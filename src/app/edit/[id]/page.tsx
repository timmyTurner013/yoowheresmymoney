"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Panel from "@/components/Panel";
import { useAuth } from "@/components/AuthProvider";
import { deleteEntry, getCategories, getEntryById, updateEntry } from "@/lib/storage";
import { Category, Entry } from "@/lib/types";
import { getCurrency } from "@/lib/currencies";

export default function EditEntryPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [type, setType] = useState<"expense" | "income">("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const id = params.id;
    if (!id) return;
    const e = getEntryById(id);
    if (!e || e.userId !== user.id) {
      router.replace("/home");
      return;
    }
    setEntry(e);
    setType(e.type);
    setDescription(e.description);
    setAmount(String(e.amount));
    setCategory(e.category);
    setNote(e.note ?? "");
    const d = new Date(e.entryDate);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    setDateTime(d.toISOString().slice(0, 16));
    setCategories(getCategories(user.id));
  }, [user, loading, params.id, router]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!entry) return;
    const amt = parseFloat(amount);
    if (!description.trim()) return setError("Describe the entry");
    if (isNaN(amt) || amt <= 0) return setError("Enter a valid amount");

    updateEntry(entry.id, {
      type,
      amount: amt,
      description: description.trim(),
      category,
      note: note.trim() || undefined,
      entryDate: new Date(dateTime).toISOString(),
    });
    router.replace("/home");
  }

  function onDelete() {
    if (!entry) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    deleteEntry(entry.id);
    router.replace("/home");
  }

  if (loading || !user || !entry) {
    return (
      <Panel>
        <div className="flex-1 flex items-center justify-center" style={{ color: "var(--text-muted)" }}>loading...</div>
      </Panel>
    );
  }

  const cur = getCurrency(user.currency);

  return (
    <Panel>
      <div className="top-accent" />
      <div className="page-title">
        <button className="back-btn" onClick={() => router.back()}>
          <svg><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <div className="title-icon" style={{ background: "rgba(var(--c-avatar),0.1)" }}>
          <svg stroke="rgba(var(--c-avatar),0.9)">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </div>
        Edit Entry
      </div>

      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div style={{ overflowY: "auto", flex: 1, minHeight: 0 }}>
          <div className="type-toggle">
            <button
              type="button"
              className={`type-btn expense-btn ${type === "expense" ? "active" : ""}`}
              onClick={() => setType("expense")}
            >
              Expense
            </button>
            <button
              type="button"
              className={`type-btn income-btn ${type === "income" ? "active" : ""}`}
              onClick={() => setType("income")}
            >
              Income
            </button>
          </div>

          {error && <div style={{ margin: "0 22px 10px" }}><div className="auth-error">{error}</div></div>}

          <div className="form-group">
            <div className="form-label">DESCRIPTION</div>
            <input className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <div className="form-group">
            <div className="form-label">AMOUNT</div>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontFamily: "var(--font-patrick)", fontSize: "22px", color: "var(--text-muted)" }}>{cur.symbol}</span>
              <input
                className="form-input amount-input"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                style={{ paddingLeft: "36px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">CATEGORY</div>
            <div className="cat-grid">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="cat-option"
                  onClick={() => setCategory(c.name)}
                  style={
                    category === c.name
                      ? {
                          background: `rgba(${c.color},0.1)`,
                          borderColor: `rgba(${c.color},0.4)`,
                          color: `rgba(${c.color},1)`,
                          transform: "scale(1.05)",
                        }
                      : undefined
                  }
                >
                  {c.emoji} {c.name}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">DATE & TIME</div>
            <input className="form-input" type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required />
          </div>

          <div className="form-group">
            <div className="form-label">NOTE</div>
            <input className="form-input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div style={{ margin: "20px 22px 10px" }}>
            <button type="button" className="btn-danger" onClick={onDelete}>
              {confirmDelete ? "Tap again to confirm delete" : "Delete Entry"}
            </button>
          </div>
        </div>

        <div style={{ padding: "0 22px 14px", flexShrink: 0 }}>
          <button type="submit" className="btn-primary">Save Changes</button>
        </div>
      </form>
    </Panel>
  );
}
