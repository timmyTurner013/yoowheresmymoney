"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Panel from "@/components/Panel";
import { register } from "@/lib/auth";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords don't match");
      return;
    }
    const result = register({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    });
    if (!result.ok) {
      setError(result.error ?? "Registration failed");
      return;
    }
    refresh();
    router.replace("/home");
  }

  return (
    <Panel>
      <div className="auth-page">
        <div className="auth-logo">
          <svg width="48" height="48" viewBox="0 0 48 48" style={{ margin: "0 auto 8px" }}>
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(90,158,110,0.4)" strokeWidth="1.5" />
            <circle cx="24" cy="24" r="14" fill="none" stroke="rgba(90,158,110,0.2)" strokeWidth="1" />
            <text
              x="24"
              y="30"
              textAnchor="middle"
              fontFamily="var(--font-patrick)"
              fontSize="16"
              fill="rgba(90,158,110,0.7)"
            >
              1¢
            </text>
          </svg>
          <div className="logo-text">yoowheresmymoney</div>
          <div className="logo-sub">let&apos;s start tracking your pennies</div>
        </div>
        <form className="auth-form" onSubmit={onSubmit}>
          {error && <div className="auth-error">{error}</div>}
          <input
            className="form-input"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            style={{ marginBottom: "10px" }}
          />
          <input
            className="form-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ marginBottom: "10px" }}
          />
          <input
            className="form-input"
            type="password"
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ marginBottom: "10px" }}
          />
          <input
            className="form-input"
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            style={{ marginBottom: "12px" }}
          />
          <button type="submit" className="btn-primary btn-green">
            Create Account
          </button>
          <div className="auth-switch">
            Already have an account? <Link href="/login">Log in</Link>
          </div>
        </form>
      </div>
    </Panel>
  );
}
