"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { getCurrency } from "@/lib/currencies";
import { updateUser } from "@/lib/storage";

export default function BudgetPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [limit, setLimit] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setLimit(user.monthlyBudgetLimit ? String(user.monthlyBudgetLimit) : "");
  }, [user, loading, router]);

  if (!user) return null;
  const cur = getCurrency(user.currency);

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const val = parseFloat(limit);
    updateUser(user.id, {
      monthlyBudgetLimit: isNaN(val) || val <= 0 ? null : val,
    });
    refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function onClear() {
    if (!user) return;
    setLimit("");
    updateUser(user.id, { monthlyBudgetLimit: null });
    refresh();
  }

  return (
    <SettingsSubLayout title="Budget Limit" iconColor="192,57,43">
      <form onSubmit={onSave}>
        <div className="form-group">
          <div className="form-label">MAX SPEND PER MONTH</div>
          <div style={{ position: "relative" }}>
            <span style={{
              position: "absolute", left: "14px", top: "50%",
              transform: "translateY(-50%)",
              fontFamily: "var(--font-patrick)", fontSize: "18px",
              color: "var(--text-muted)",
            }}>{cur.symbol}</span>
            <input
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              placeholder="e.g. 15000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              style={{ paddingLeft: "36px" }}
            />
          </div>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "8px" }}>
            Your balance number will turn red as you approach this limit.
            Leave empty to disable warnings.
          </p>
        </div>

        <div style={{ padding: "10px 22px 6px" }}>
          <button type="submit" className="btn-primary">
            {saved ? "✓ Saved" : "Save Changes"}
          </button>
        </div>

        {user.monthlyBudgetLimit !== null && (
          <div style={{ padding: "6px 22px 14px" }}>
            <button type="button" className="btn-danger" onClick={onClear}>
              Remove Budget Limit
            </button>
          </div>
        )}
      </form>
    </SettingsSubLayout>
  );
}
