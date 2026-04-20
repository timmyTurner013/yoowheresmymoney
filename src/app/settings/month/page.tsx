"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { getCurrency } from "@/lib/currencies";
import { updateUser } from "@/lib/storage";

export default function MonthSetupPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [monthStartDay, setMonthStartDay] = useState(1);
  const [monthlyStartingAmount, setMonthlyStartingAmount] = useState("0");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setMonthStartDay(user.monthStartDay);
    setMonthlyStartingAmount(String(user.monthlyStartingAmount));
  }, [user, loading, router]);

  if (!user) return null;
  const cur = getCurrency(user.currency);

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const day = Math.max(1, Math.min(28, monthStartDay));
    const amt = parseFloat(monthlyStartingAmount) || 0;
    updateUser(user.id, {
      monthStartDay: day,
      monthlyStartingAmount: amt,
    });
    refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <SettingsSubLayout title="Month Setup" iconColor="230,126,34">
      <form onSubmit={onSave}>
        <div className="form-group">
          <div className="form-label">DAY OF MONTH YOUR CYCLE STARTS</div>
          <input
            type="number"
            min="1"
            max="28"
            className="form-input"
            value={monthStartDay}
            onChange={(e) => setMonthStartDay(parseInt(e.target.value) || 1)}
          />
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
            E.g., if your salary comes on the 5th, set this to 5.
          </p>
        </div>

        <div className="form-group">
          <div className="form-label">STARTING AMOUNT EACH MONTH</div>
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
              value={monthlyStartingAmount}
              onChange={(e) => setMonthlyStartingAmount(e.target.value)}
              style={{ paddingLeft: "36px" }}
            />
          </div>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
            The money you start each month with before any entries.
          </p>
        </div>

        <div style={{ padding: "10px 22px 14px" }}>
          <button type="submit" className="btn-primary">
            {saved ? "✓ Saved" : "Save Changes"}
          </button>
        </div>
      </form>
    </SettingsSubLayout>
  );
}
