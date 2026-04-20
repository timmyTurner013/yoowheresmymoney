"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { requestCredentialChange } from "@/lib/auth";

export default function SecurityPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [mode, setMode] = useState<"email" | "password" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
  }, [user, loading, router]);

  function requestEmailChange(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user) return;
    const r = requestCredentialChange(user.id, "email-change", newEmail.trim());
    if (!r.ok) {
      setError(r.error ?? "Failed");
      return;
    }
    setOtpCode(r.otp ?? null);
    setMode("email");
  }

  function requestPasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user) return;
    const r = requestCredentialChange(user.id, "password-change", newPassword);
    if (!r.ok) {
      setError(r.error ?? "Failed");
      return;
    }
    setOtpCode(r.otp ?? null);
    setMode("password");
  }

  useEffect(() => {
    if (otpCode) {
      const t = setTimeout(() => router.push("/verify-otp"), 1800);
      return () => clearTimeout(t);
    }
  }, [otpCode, router]);

  if (!user) return null;

  return (
    <SettingsSubLayout title="Login & Security" iconColor="231,76,60">
      {error && <div style={{ margin: "0 22px 10px" }}><div className="auth-error">{error}</div></div>}

      {otpCode && (
        <div className="form-group">
          <div className="otp-info">
            📬 Your verification code is <strong>{otpCode}</strong>
            <div style={{ fontSize: "10px", marginTop: "6px", opacity: 0.7 }}>
              (In production, this would be emailed to you)
            </div>
          </div>
          <div style={{ textAlign: "center", fontSize: "12px", color: "var(--text-muted)" }}>
            Redirecting to verification...
          </div>
        </div>
      )}

      {!otpCode && (
        <>
          <form onSubmit={requestEmailChange} className="form-group">
            <div className="form-label">CHANGE EMAIL</div>
            <input
              className="form-input"
              type="email"
              placeholder="new@email.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              style={{ marginBottom: "8px" }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={!newEmail.trim()}
            >
              Request OTP for Email Change
            </button>
          </form>

          <form onSubmit={requestPasswordChange} className="form-group">
            <div className="form-label">CHANGE PASSWORD</div>
            <input
              className="form-input"
              type="password"
              placeholder="new password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ marginBottom: "8px" }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={!newPassword}
            >
              Request OTP for Password Change
            </button>
          </form>
        </>
      )}
    </SettingsSubLayout>
  );
}
