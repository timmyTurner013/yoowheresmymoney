import { Entry, User } from "./types";

/**
 * Given a user's monthStartDay, returns the start date of the current accounting month.
 * Example: if monthStartDay=5 and today is Apr 10, returns Apr 5.
 * If today is Apr 3 and monthStartDay=5, returns Mar 5.
 */
export function currentMonthStart(monthStartDay: number, now = new Date()): Date {
  const d = new Date(now);
  if (d.getDate() >= monthStartDay) {
    return new Date(d.getFullYear(), d.getMonth(), monthStartDay);
  }
  return new Date(d.getFullYear(), d.getMonth() - 1, monthStartDay);
}

/**
 * Given a user's monthStartDay, returns the start of the NEXT accounting month.
 */
export function nextMonthStart(monthStartDay: number, now = new Date()): Date {
  const start = currentMonthStart(monthStartDay, now);
  return new Date(start.getFullYear(), start.getMonth() + 1, monthStartDay);
}

/**
 * Returns entries within the current accounting month.
 */
export function entriesForCurrentMonth(
  entries: Entry[],
  monthStartDay: number,
  now = new Date()
): Entry[] {
  const start = currentMonthStart(monthStartDay, now).getTime();
  const end = nextMonthStart(monthStartDay, now).getTime();
  return entries.filter((e) => {
    const t = new Date(e.entryDate).getTime();
    return t >= start && t < end;
  });
}

/**
 * Calculates current month's balance = startingAmount + income - expense.
 */
export function currentMonthBalance(
  user: User,
  entries: Entry[],
  now = new Date()
): { balance: number; income: number; expense: number } {
  const monthEntries = entriesForCurrentMonth(entries, user.monthStartDay, now);
  let income = 0;
  let expense = 0;
  for (const e of monthEntries) {
    if (e.type === "income") income += e.amount;
    else expense += e.amount;
  }
  const balance = user.monthlyStartingAmount + income - expense;
  return { balance, income, expense };
}

/**
 * Determines budget warning level: 0 (safe), 1 (approaching), 2 (at/over).
 * Approaching = within 20% of limit.
 */
export function budgetWarningLevel(
  user: User,
  entries: Entry[],
  now = new Date()
): 0 | 1 | 2 {
  if (!user.monthlyBudgetLimit) return 0;
  const { expense } = currentMonthBalance(user, entries, now);
  const ratio = expense / user.monthlyBudgetLimit;
  if (ratio >= 1) return 2;
  if (ratio >= 0.8) return 1;
  return 0;
}

/**
 * Returns a color (rgba) based on budget warning level.
 */
export function balanceColorForWarning(level: 0 | 1 | 2): string {
  if (level === 2) return "rgba(192,57,43,0.95)";
  if (level === 1) return "rgba(192,57,43,0.7)";
  return "rgba(42,42,42,1)";
}

/**
 * Format month name + year — e.g. "APRIL 2026"
 */
export function monthLabel(date: Date): string {
  return date
    .toLocaleDateString("en-US", { month: "long", year: "numeric" })
    .toUpperCase();
}

/**
 * Group entries by calendar month label, sorted newest first.
 */
export function groupEntriesByMonth(entries: Entry[]): {
  label: string;
  entries: Entry[];
}[] {
  const sorted = [...entries].sort(
    (a, b) =>
      new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()
  );
  const groups = new Map<string, Entry[]>();
  for (const e of sorted) {
    const d = new Date(e.entryDate);
    const label = monthLabel(d);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(e);
  }
  return Array.from(groups.entries()).map(([label, entries]) => ({
    label,
    entries,
  }));
}

/**
 * Category totals for current month (for stats bar chart).
 */
export function categoryTotalsForMonth(
  entries: Entry[],
  monthStartDay: number,
  type: "expense" | "income" = "expense",
  now = new Date()
): { category: string; total: number }[] {
  const monthEntries = entriesForCurrentMonth(entries, monthStartDay, now).filter(
    (e) => e.type === type
  );
  const totals = new Map<string, number>();
  for (const e of monthEntries) {
    totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  }
  return Array.from(totals.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Format entry date relative: "Today", "Yesterday", or "Apr 10"
 */
export function relativeDate(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (today.getTime() - dDay.getTime()) / (1000 * 60 * 60 * 24);

  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
