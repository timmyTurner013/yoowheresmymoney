"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import {
  addRecurring,
  deleteRecurring,
  getCategories,
  getRecurring,
  updateRecurring,
} from "@/lib/storage";
import { Category, RecurringEntry } from "@/lib/types";
import { formatAmount, getCurrency } from "@/lib/currencies";

export default function RecurringPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [recurring, setRecurring] = useState<RecurringEntry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);

  // form state
  const [type, setType] = useState<"expense" | "income">("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Bills");
  const [day, setDay] = useState(1);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setRecurring(getRecurring(user.id));
    setCategories(getCategories(user.id));
  }, [user, loading, router]);

  function refreshList() {
    if (user) setRecurring(getRecurring(user.id));
  }

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const amt = parseFloat(amount);
    if (!description.trim() || isNaN(amt) || amt <= 0) return;
    addRecurring(user.id, {
      type,
      amount: amt,
      description: description.trim(),
      category,
      dayOfMonth: Math.max(1, Math.min(28, day)),
      isActive: true,
    });
    setDescription("");
    setAmount("");
    setShowForm(false);
    refreshList();
  }

  function onToggle(r: RecurringEntry) {
    updateRecurring(r.id, { isActive: !r.isActive });
    refreshList();
  }

  function onDelete(id: string) {
    deleteRecurring(id);
    refreshList();
  }

  if (!user) return null;
  const cur = getCurrency(user.currency);

  return (
    <SettingsSubLayout title="Recurring Entries" iconColor="52,152,219">
      <div className="settings-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div className="settings-section-title">MONTHLY AUTO-ENTRIES</div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="add-btn"
            style={{ border: "none" }}
          >
            {showForm ? "Cancel" : "+ New"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={onAdd} style={{ padding: "10px", background: "var(--bg-soft)", borderRadius: "10px", marginBottom: "10px" }}>
            <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
              <button type="button" className={`type-btn expense-btn ${type === "expense" ? "active" : ""}`} onClick={() => setType("expense")} style={{ padding: "6px" }}>Expense</button>
              <button type="button" className={`type-btn income-btn ${type === "income" ? "active" : ""}`} onClick={() => setType("income")} style={{ padding: "6px" }}>Income</button>
            </div>
            <input className="form-input" placeholder="Description (e.g. Netflix)" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ marginBottom: "6px" }} />
            <input className="form-input" type="number" step="0.01" min="0" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required style={{ marginBottom: "6px" }} />
            <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)} style={{ marginBottom: "6px" }}>
              {categories.map((c) => <option key={c.id} value={c.name}>{c.emoji} {c.name}</option>)}
            </select>
            <input className="form-input" type="number" min="1" max="28" placeholder="Day of month (1-28)" value={day} onChange={(e) => setDay(parseInt(e.target.value) || 1)} style={{ marginBottom: "8px" }} />
            <button type="submit" className="btn-primary" style={{ padding: "8px", fontSize: "13px" }}>Save</button>
          </form>
        )}

        {recurring.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">🔁</div>
            no recurring entries yet
          </div>
        ) : (
          recurring.map((r) => {
            const cat = categories.find((c) => c.name === r.category);
            const color = cat?.color ?? "149,165,166";
            return (
              <div key={r.id} className="setting-item" style={{ borderLeft: `2.5px solid rgba(${color},0.4)` }}>
                <div className="setting-left" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "20px" }}>{cat?.emoji}</div>
                  <div className="setting-info" style={{ minWidth: 0 }}>
                    <h4 style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description}</h4>
                    <p>
                      {r.type === "expense" ? "-" : "+"}{formatAmount(r.amount, user.currency)} · day {r.dayOfMonth} · {r.isActive ? "active" : "paused"}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <div className={`toggle-switch ${r.isActive ? "on" : ""}`} onClick={() => onToggle(r)} />
                  <button
                    onClick={() => onDelete(r.id)}
                    style={{ background: "none", border: "none", color: "rgba(var(--c-expense),0.5)", cursor: "pointer", fontSize: "16px", padding: "4px 8px" }}
                    aria-label="delete"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })
        )}
        <p style={{ fontSize: "11px", color: "var(--text-muted)", padding: "10px 0" }}>
          These are automatically added as entries when you open the app on or after their day each month.
        </p>
      </div>
    </SettingsSubLayout>
  );
}
