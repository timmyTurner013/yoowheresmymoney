// Quick sanity tests for money logic - run with: node scripts/test-logic.mjs

import {
  currentMonthStart,
  nextMonthStart,
  entriesForCurrentMonth,
  currentMonthBalance,
  budgetWarningLevel,
  groupEntriesByMonth,
  categoryTotalsForMonth,
  relativeDate,
  monthLabel,
} from "../src/lib/money.ts";

let passed = 0;
let failed = 0;

function assert(cond, label) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.log(`  ✗ ${label}`);
  }
}

function eq(a, b, label) {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.log(`  ✗ ${label} — expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
  }
}

console.log("\n== currentMonthStart ==");
// If today is Apr 10 and month start = 5, accounting month started Apr 5
let now = new Date(2026, 3, 10); // Apr 10, 2026
let start = currentMonthStart(5, now);
eq(
  [start.getFullYear(), start.getMonth(), start.getDate()],
  [2026, 3, 5],
  "Apr 10 with start=5 → Apr 5"
);

// If today is Apr 3 and month start = 5, accounting month started Mar 5
now = new Date(2026, 3, 3);
start = currentMonthStart(5, now);
eq(
  [start.getFullYear(), start.getMonth(), start.getDate()],
  [2026, 2, 5],
  "Apr 3 with start=5 → Mar 5"
);

console.log("\n== entriesForCurrentMonth ==");
now = new Date(2026, 3, 15); // Apr 15
const entries = [
  { entryDate: "2026-04-01T10:00:00Z", amount: 100, type: "expense", description: "test", category: "Food", userId: "u", id: "1", createdAt: "" },
  { entryDate: "2026-04-10T10:00:00Z", amount: 200, type: "expense", description: "test", category: "Food", userId: "u", id: "2", createdAt: "" },
  { entryDate: "2026-03-20T10:00:00Z", amount: 300, type: "expense", description: "test", category: "Food", userId: "u", id: "3", createdAt: "" },
];
const thisMonth = entriesForCurrentMonth(entries, 1, now);
eq(thisMonth.length, 2, "2 entries in April (start day 1)");

const thisMonth2 = entriesForCurrentMonth(entries, 25, now);
// Accounting month started Mar 25
eq(thisMonth2.length, 3, "All 3 entries when start day is 25 (Mar 25 → Apr 25)");

console.log("\n== currentMonthBalance ==");
const user = {
  id: "u", fullName: "test", email: "t@t.com", passwordHash: "",
  currency: "BDT", monthStartDay: 1, monthlyStartingAmount: 1000,
  monthlyBudgetLimit: null, darkMode: false, globalBalance: 0, createdAt: "",
};
const entries2 = [
  { entryDate: "2026-04-05T10:00:00Z", amount: 500, type: "income", description: "", category: "Income", userId: "u", id: "1", createdAt: "" },
  { entryDate: "2026-04-10T10:00:00Z", amount: 200, type: "expense", description: "", category: "Food", userId: "u", id: "2", createdAt: "" },
  { entryDate: "2026-04-12T10:00:00Z", amount: 100, type: "expense", description: "", category: "Bills", userId: "u", id: "3", createdAt: "" },
];
const bal = currentMonthBalance(user, entries2, new Date(2026, 3, 15));
eq(bal, { balance: 1200, income: 500, expense: 300 }, "1000 + 500 income - 300 expense = 1200");

console.log("\n== budgetWarningLevel ==");
const userWithLimit = { ...user, monthlyBudgetLimit: 1000 };
// 300 spent out of 1000 → safe
eq(budgetWarningLevel(userWithLimit, entries2, new Date(2026, 3, 15)), 0, "30% spent → safe (0)");

const bigExpenses = [
  { entryDate: "2026-04-10T10:00:00Z", amount: 850, type: "expense", description: "", category: "Bills", userId: "u", id: "1", createdAt: "" },
];
// 850/1000 = 85% → approaching
eq(budgetWarningLevel(userWithLimit, bigExpenses, new Date(2026, 3, 15)), 1, "85% spent → approaching (1)");

const overExpenses = [
  { entryDate: "2026-04-10T10:00:00Z", amount: 1200, type: "expense", description: "", category: "Bills", userId: "u", id: "1", createdAt: "" },
];
eq(budgetWarningLevel(userWithLimit, overExpenses, new Date(2026, 3, 15)), 2, "120% spent → over (2)");

// Without limit
eq(budgetWarningLevel(user, overExpenses, new Date(2026, 3, 15)), 0, "No limit → always safe");

console.log("\n== monthLabel ==");
eq(monthLabel(new Date(2026, 3, 1)), "APRIL 2026", "April 2026 label");

console.log("\n== categoryTotalsForMonth ==");
const totals = categoryTotalsForMonth(entries2, 1, "expense", new Date(2026, 3, 15));
eq(totals, [{ category: "Food", total: 200 }, { category: "Bills", total: 100 }], "Expense totals by category");

console.log(`\n=== ${passed}/${passed + failed} passed ===`);
if (failed > 0) process.exit(1);
