"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Panel from "@/components/Panel";
import NavBar from "@/components/NavBar";
import { useAuth } from "@/components/AuthProvider";
import { getCategories, getEntries } from "@/lib/storage";
import { Category, Entry } from "@/lib/types";
import { formatAmount } from "@/lib/currencies";
import { categoryTotalsForMonth, currentMonthBalance } from "@/lib/money";

export default function StatsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setEntries(getEntries(user.id));
    setCategories(getCategories(user.id));
  }, [user, loading, router]);

  if (loading || !user) {
    return <Panel><div className="flex-1 flex items-center justify-center" style={{ color: "var(--text-muted)" }}>loading...</div></Panel>;
  }

  const { income, expense } = currentMonthBalance(user, entries);
  const net = income - expense;

  const expenseByCategory = categoryTotalsForMonth(entries, user.monthStartDay, "expense");
  const maxExpense = Math.max(...expenseByCategory.map((c) => c.total), 1);

  return (
    <Panel>
      <div className="top-accent" />
      <div className="page-title">
        <div className="title-icon" style={{ background: "rgba(var(--cat-groceries),0.1)" }}>
          <svg stroke="rgba(var(--cat-groceries),0.9)" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        </div>
        Stats
      </div>

      <div className="stats-scroll">
        <div className="stat-summary">
          <div className="stat-mini in">
            <div className="stat-mini-label">INCOME</div>
            <div className="stat-mini-val">+{formatAmount(income, user.currency)}</div>
          </div>
          <div className="stat-mini out">
            <div className="stat-mini-label">SPENT</div>
            <div className="stat-mini-val">-{formatAmount(expense, user.currency)}</div>
          </div>
          <div className="stat-mini net">
            <div className="stat-mini-label">NET</div>
            <div className="stat-mini-val">
              {net >= 0 ? "+" : "-"}{formatAmount(Math.abs(net), user.currency)}
            </div>
          </div>
        </div>

        <div className="stat-card spending">
          <div className="stat-card-title">SPENDING THIS MONTH</div>
          {expenseByCategory.length === 0 ? (
            <div style={{ fontSize: "13px", color: "var(--text-muted)", textAlign: "center", padding: "14px 0" }}>
              no expenses logged yet
            </div>
          ) : (
            expenseByCategory.map((item) => {
              const cat = categories.find((c) => c.name === item.category);
              const color = cat?.color ?? "149,165,166";
              const pct = (item.total / maxExpense) * 100;
              return (
                <div className="stat-bar-row" key={item.category}>
                  <div className="stat-bar-label">{item.category}</div>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${pct}%`,
                        background: `rgba(${color},0.45)`,
                      }}
                    />
                  </div>
                  <div className="stat-bar-val">{formatAmount(item.total, user.currency)}</div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <NavBar />
    </Panel>
  );
}
