"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { CURRENCIES } from "@/lib/currencies";
import { updateUser } from "@/lib/storage";

export default function CurrencyPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
  }, [user, loading, router]);

  if (!user) return null;

  function select(code: string) {
    if (!user) return;
    updateUser(user.id, { currency: code });
    refresh();
  }

  return (
    <SettingsSubLayout title="Currency" iconColor="90,158,110">
      <div className="settings-section">
        <div className="settings-section-title">PICK YOUR CURRENCY</div>
        {CURRENCIES.map((c) => {
          const selected = user.currency === c.code;
          return (
            <div
              key={c.code}
              className="setting-item"
              onClick={() => select(c.code)}
              style={selected ? {
                background: "rgba(var(--c-income),0.08)",
                border: "1px solid rgba(var(--c-income),0.2)",
              } : undefined}
            >
              <div className="setting-left">
                <div className="setting-icon" style={{
                  background: "rgba(var(--c-income),0.1)",
                  color: "rgba(var(--c-income),0.9)",
                  fontFamily: "var(--font-patrick)",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}>
                  {c.symbol}
                </div>
                <div className="setting-info">
                  <h4>{c.name}</h4>
                  <p>{c.code}</p>
                </div>
              </div>
              {selected && <div style={{ color: "rgba(var(--c-income),0.9)", fontSize: "16px" }}>✓</div>}
            </div>
          );
        })}
      </div>
    </SettingsSubLayout>
  );
}
