"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Panel from "@/components/Panel";
import NavBar from "@/components/NavBar";
import EntryRow from "@/components/EntryRow";
import { useAuth } from "@/components/AuthProvider";
import { getEntries, getSummaries, getUserById } from "@/lib/storage";
import { runStartupAutomation } from "@/lib/automation";
import { Entry, MonthlySummary } from "@/lib/types";
import { formatAmount } from "@/lib/currencies";
import {
  balanceColorForWarning,
  budgetWarningLevel,
  currentMonthBalance,
  currentMonthStart,
  entriesForCurrentMonth,
  monthLabel,
} from "@/lib/money";

export default function HomePage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [summaries, setSummaries] = useState<MonthlySummary[]>([]);
  const [ranAutomation, setRanAutomation] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!ranAutomation) {
      runStartupAutomation(user);
      setRanAutomation(true);
      refresh();
      return;
    }
    setEntries(getEntries(user.id));
    setSummaries(getSummaries(user.id));
  }, [user, loading, router, ranAutomation, refresh]);

  if (loading || !user) {
    return (
      <Panel>
        <div className="flex-1 flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
          loading...
        </div>
      </Panel>
    );
  }

  const now = new Date();
  const monthStart = currentMonthStart(user.monthStartDay, now);
  const { balance, income, expense } = currentMonthBalance(user, entries, now);
  const warningLevel = budgetWarningLevel(user, entries, now);
  const balanceColor = balanceColorForWarning(warningLevel);

  const monthEntries = entriesForCurrentMonth(entries, user.monthStartDay, now)
    .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

  // Most recent month summary that hasn't been shown this session — simple flag
  const lastSummary = summaries
    .sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];

  const initial = user.fullName.charAt(0).toUpperCase() || "U";

  return (
    <Panel>
      <div className="top-accent" />
      <div className="page-header">
        <div className="app-name">
          yoowheresmymoney
          <div className="penny-icon">1¢</div>
        </div>
        <Link href="/settings" className="user-avatar">
          {initial}
        </Link>
      </div>

      <div className="balance-card">
        <div className="month-label">{monthLabel(monthStart)}</div>
        <div className="balance-row">
          <div className="balance" style={{ color: balanceColor }}>
            {formatAmount(balance, user.currency)}
          </div>
          {income > 0 && (
            <div className="income-badge">
              +{formatAmount(income, user.currency)}
            </div>
          )}
        </div>
        <div className="hatch-accent" />
        {warningLevel > 0 && user.monthlyBudgetLimit && (
          <div style={{ fontSize: "11px", color: "rgba(var(--c-expense), 0.8)", marginTop: "6px", fontWeight: 600 }}>
            {warningLevel === 2
              ? `⚠ Over limit! You've spent ${formatAmount(expense, user.currency)} of ${formatAmount(user.monthlyBudgetLimit, user.currency)}`
              : `⚠ Careful — ${formatAmount(user.monthlyBudgetLimit - expense, user.currency)} left this month`}
          </div>
        )}
      </div>

      {lastSummary && lastSummary.year === now.getFullYear() && (
        <div className="summary-card">
          <div className="summary-title">LAST MONTH WRAP-UP</div>
          <div className="summary-flow">
            Started with {formatAmount(lastSummary.startingAmount, user.currency)} → earned {formatAmount(lastSummary.totalIncome, user.currency)} → spent {formatAmount(lastSummary.totalExpense, user.currency)} → carried {formatAmount(lastSummary.carriedToGlobal, user.currency)} to global 🎉
          </div>
        </div>
      )}

      <div className="entries-section">
        <div className="entries-header">
          <span className="entries-title">THIS MONTH</span>
          <Link href="/add" className="add-btn">+ Add</Link>
        </div>
        <div className="entries-box">
          <div className="entries-list">
            {monthEntries.length === 0 ? (
              <div className="empty-state">
                <div className="emoji">💸</div>
                no entries yet this month.
                <br />
                <span style={{ fontSize: "11px" }}>tap + Add to log one.</span>
              </div>
            ) : (
              monthEntries.map((e) => (
                <EntryRow key={e.id} entry={e} currencyCode={user.currency} />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="global-card">
        <div className="global-label">GLOBAL BALANCE</div>
        <div className="global-row">
          <span className="global-amount">{formatAmount(user.globalBalance, user.currency)}</span>
          <span className="global-note">↑ carried over</span>
        </div>
      </div>

      <NavBar />
    </Panel>
  );
}
