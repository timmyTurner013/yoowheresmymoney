"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Panel from "@/components/Panel";
import NavBar from "@/components/NavBar";
import EntryRow from "@/components/EntryRow";
import { useAuth } from "@/components/AuthProvider";
import { getCategories, getEntries } from "@/lib/storage";
import { Category, Entry } from "@/lib/types";
import { groupEntriesByMonth } from "@/lib/money";

type Filter = "all" | "expense" | "income" | string;

export default function HistoryPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setEntries(getEntries(user.id));
    setCategories(getCategories(user.id));
  }, [user, loading, router]);

  const filtered = useMemo(() => {
    let result = entries;
    if (filter === "expense") result = result.filter((e) => e.type === "expense");
    else if (filter === "income") result = result.filter((e) => e.type === "income");
    else if (filter !== "all") result = result.filter((e) => e.category === filter);

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          (e.note && e.note.toLowerCase().includes(q)) ||
          e.category.toLowerCase().includes(q)
      );
    }
    return groupEntriesByMonth(result);
  }, [entries, filter, search]);

  if (loading || !user) {
    return <Panel><div className="flex-1 flex items-center justify-center" style={{ color: "var(--text-muted)" }}>loading...</div></Panel>;
  }

  return (
    <Panel>
      <div className="top-accent" />
      <div className="page-title">
        <div className="title-icon" style={{ background: "rgba(var(--c-action),0.1)" }}>
          <svg stroke="rgba(var(--c-action),0.9)" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        History
      </div>

      <div style={{ margin: "0 22px 10px" }}>
        <input
          className="form-input"
          placeholder="🔍 Search entries..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filter-row">
        <div
          className={`filter-chip ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All
        </div>
        <div
          className={`filter-chip ${filter === "expense" ? "active" : ""}`}
          onClick={() => setFilter("expense")}
          style={filter === "expense" ? { borderColor: "rgba(var(--c-expense),0.4)", background: "rgba(var(--c-expense),0.08)", color: "rgba(var(--c-expense),1)" } : { borderColor: "rgba(var(--c-expense),0.18)", color: "rgba(var(--c-expense),0.6)" }}
        >
          Expenses
        </div>
        <div
          className={`filter-chip ${filter === "income" ? "active" : ""}`}
          onClick={() => setFilter("income")}
          style={filter === "income" ? { borderColor: "rgba(var(--c-income),0.4)", background: "rgba(var(--c-income),0.08)", color: "rgba(var(--c-income),1)" } : { borderColor: "rgba(var(--c-income),0.18)", color: "rgba(var(--c-income),0.6)" }}
        >
          Income
        </div>
        {categories.filter(c => c.name !== "Income").slice(0, 6).map((c) => (
          <div
            key={c.id}
            className={`filter-chip ${filter === c.name ? "active" : ""}`}
            onClick={() => setFilter(c.name)}
            style={filter === c.name ? {
              borderColor: `rgba(${c.color},0.4)`,
              background: `rgba(${c.color},0.08)`,
              color: `rgba(${c.color},1)`,
            } : {
              borderColor: `rgba(${c.color},0.2)`,
              color: `rgba(${c.color},0.6)`,
            }}
          >
            {c.name}
          </div>
        ))}
      </div>

      <div className="entries-section" style={{ marginTop: 0 }}>
        <div className="entries-box" style={{ borderColor: "rgba(var(--cat-groceries),0.18)" }}>
          <div className="entries-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="emoji">📭</div>
                no entries found
              </div>
            ) : (
              filtered.map((group) => (
                <div key={group.label}>
                  <div className="month-group-label">{group.label}</div>
                  {group.entries.map((e) => (
                    <EntryRow key={e.id} entry={e} currencyCode={user.currency} showFullDate />
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <NavBar />
    </Panel>
  );
}
