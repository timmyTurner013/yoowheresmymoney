"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Panel from "@/components/Panel";
import { useAuth } from "@/components/AuthProvider";
import { verifyOtpAndApplyChange } from "@/lib/auth";
import { getPendingOtp } from "@/lib/storage";

export default function VerifyOtpPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const p = getPendingOtp();
    if (!p) {
      router.replace("/settings/security");
      return;
    }
    setPendingCode(p.code);
  }, [user, loading, router]);

  function handleChange(i: number, val: string) {
    const d = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 5) {
      inputRefs.current[i + 1]?.focus();
    }
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputRefs.current[i - 1]?.focus();
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const code = digits.join("");
    if (code.length !== 6) return setError("Enter all 6 digits");
    const r = verifyOtpAndApplyChange(code);
    if (!r.ok) {
      setError(r.error ?? "Verification failed");
      return;
    }
    setSuccess(true);
    refresh();
    setTimeout(() => router.replace("/settings"), 1400);
  }

  if (!user) return null;

  return (
    <Panel>
      <div className="auth-page">
        <div className="auth-logo">
          <svg width="48" height="48" viewBox="0 0 48 48" style={{ margin: "0 auto 8px" }}>
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(231,76,60,0.4)" strokeWidth="1.5" />
            <circle cx="24" cy="24" r="14" fill="none" stroke="rgba(231,76,60,0.2)" strokeWidth="1" />
            <text x="24" y="30" textAnchor="middle" fontFamily="var(--font-patrick)" fontSize="16" fill="rgba(231,76,60,0.7)">
              1¢
            </text>
          </svg>
          <div className="logo-text">Verify your change</div>
          <div className="logo-sub">Enter the 6-digit code</div>
        </div>

        {pendingCode && (
          <div className="otp-info" style={{ maxWidth: "280px", width: "100%" }}>
            🧪 Local mode — your code: <strong>{pendingCode}</strong>
          </div>
        )}

        <form onSubmit={onSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          {success && <div style={{
            background: "rgba(var(--c-income), 0.08)",
            border: "1px solid rgba(var(--c-income), 0.25)",
            color: "rgba(var(--c-income), 1)",
            padding: "8px 12px",
            borderRadius: "8px",
            fontSize: "12px",
            marginBottom: "10px",
            textAlign: "center",
          }}>
            ✓ Change applied! Redirecting...
          </div>}

          <div className="otp-inputs">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                className="otp-input"
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <button type="submit" className="btn-primary">Verify</button>
        </form>
      </div>
    </Panel>
  );
}
