"use client";

import {
  addEntry,
  addSummary,
  getEntries,
  getRecurring,
  getSummaries,
  updateUser,
} from "./storage";
import { User } from "./types";
import { currentMonthStart } from "./money";

/**
 * Applies recurring entries that haven't been added this month yet.
 * Runs when the user opens the app.
 */
export function applyRecurring(user: User): void {
  const recurring = getRecurring(user.id).filter((r) => r.isActive);
  if (recurring.length === 0) return;

  const now = new Date();
  const monthStart = currentMonthStart(user.monthStartDay, now);
  const entries = getEntries(user.id);

  for (const r of recurring) {
    // The target date for this month's recurring: this month, day-of-month
    const targetDate = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth(),
      Math.min(r.dayOfMonth, 28)
    );
    // If the target day is before the accounting month start, it's next month
    if (targetDate < monthStart) {
      targetDate.setMonth(targetDate.getMonth() + 1);
    }
    // Only apply if we're on or past the target date
    if (now < targetDate) continue;

    // Check if already applied this month
    const alreadyApplied = entries.some((e) => {
      const eDate = new Date(e.entryDate);
      return (
        e.description === r.description &&
        e.amount === r.amount &&
        e.type === r.type &&
        eDate.getFullYear() === targetDate.getFullYear() &&
        eDate.getMonth() === targetDate.getMonth()
      );
    });
    if (alreadyApplied) continue;

    addEntry(user.id, {
      type: r.type,
      amount: r.amount,
      description: r.description,
      category: r.category,
      note: "(recurring)",
      entryDate: targetDate.toISOString(),
    });
  }
}

/**
 * Detects when a month has ended and creates a summary + carries over to global.
 * Runs on home page load. Creates summaries for any fully-complete past months that don't have one.
 */
export function closeCompletedMonths(user: User): boolean {
  const now = new Date();
  const currentStart = currentMonthStart(user.monthStartDay, now);
  const summaries = getSummaries(user.id);
  const entries = getEntries(user.id);

  // Find earliest entry date
  if (entries.length === 0) return false;
  const earliest = entries.reduce(
    (min, e) =>
      new Date(e.entryDate).getTime() < min.getTime()
        ? new Date(e.entryDate)
        : min,
    new Date(entries[0].entryDate)
  );
  const earliestStart = currentMonthStart(user.monthStartDay, earliest);

  let changed = false;
  let globalAdd = 0;

  // Iterate months from earliest through (but not including) current
  const cursor = new Date(earliestStart);
  while (cursor < currentStart) {
    const monthStart = new Date(cursor);
    const monthEnd = new Date(cursor);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    // Summary identity — year+month of monthStart
    const y = monthStart.getFullYear();
    const m = monthStart.getMonth();
    const exists = summaries.some((s) => s.year === y && s.month === m);

    if (!exists) {
      const monthEntries = entries.filter((e) => {
        const t = new Date(e.entryDate).getTime();
        return t >= monthStart.getTime() && t < monthEnd.getTime();
      });

      if (monthEntries.length > 0) {
        const income = monthEntries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
        const expense = monthEntries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
        const starting = user.monthlyStartingAmount;
        const closing = starting + income - expense;
        const carry = Math.max(0, closing); // only carry positive amounts to global

        addSummary({
          userId: user.id,
          year: y,
          month: m,
          startingAmount: starting,
          totalIncome: income,
          totalExpense: expense,
          closingAmount: closing,
          carriedToGlobal: carry,
        });
        globalAdd += carry;
        changed = true;
      }
    }

    cursor.setMonth(cursor.getMonth() + 1);
  }

  if (changed && globalAdd !== 0) {
    updateUser(user.id, { globalBalance: user.globalBalance + globalAdd });
  }
  return changed;
}

/**
 * Runs all startup automation: recurring entries + month closures.
 */
export function runStartupAutomation(user: User): boolean {
  applyRecurring(user);
  return closeCompletedMonths(user);
}
