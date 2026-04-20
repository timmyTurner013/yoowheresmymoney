"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Panel from "@/components/Panel";
import { useAuth } from "@/components/AuthProvider";
import { addEntry, getCategories } from "@/lib/storage";
import { Category } from "@/lib/types";
import { getCurrency } from "@/lib/currencies";

export default function AddEntryPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [type, setType] = useState<"expense" | "income">("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setCategories(getCategories(user.id));
  }, [user, loading, router]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (!user) return;
    if (!description.trim()) return setError("Describe the entry");
    if (isNaN(amt) || amt <= 0) return setError("Enter a valid amount");

    addEntry(user.id, {
      type,
      amount: amt,
      description: description.trim(),
      category,
      note: note.trim() || undefined,
      entryDate: new Date(dateTime).toISOString(),
    });
    router.replace("/home");
  }

  if (loading || !user) {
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
        <div className="title-icon" style={{ background: "rgba(var(--c-action),0.1)" }}>
          <svg stroke="rgba(var(--c-action),0.9)">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
        New Entry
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
            <div className="form-label">WHAT {type === "expense" ? "DID YOU SPEND ON" : "RECEIVED"}?</div>
            <input
              className="form-input"
              placeholder={type === "expense" ? "e.g. Burger at Star Kebab" : "e.g. Freelance payment"}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label">AMOUNT</div>
            <div style={{ position: "relative" }}>
              <span style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                fontFamily: "var(--font-patrick)",
                fontSize: "22px",
                color: "var(--text-muted)",
              }}>{cur.symbol}</span>
              <input
                className="form-input amount-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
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
            <input
              className="form-input"
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label">NOTE (OPTIONAL)</div>
            <input
              className="form-input"
              placeholder="Any extra details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <div style={{ padding: "0 22px 14px", flexShrink: 0 }}>
          <button type="submit" className="btn-primary">Save Entry</button>
        </div>
      </form>
    </Panel>
  );
}
