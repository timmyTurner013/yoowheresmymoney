"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Panel from "@/components/Panel";
import { login } from "@/lib/auth";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = login(email.trim(), password);
    if (!result.ok) {
      setError(result.error ?? "Login failed");
      return;
    }
    refresh();
    router.replace("/home");
  }

  return (
    <Panel>
      <div className="auth-page">
        <div className="auth-logo">
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            style={{ margin: "0 auto 8px" }}
          >
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(123,163,201,0.4)" strokeWidth="1.5" />
            <circle cx="24" cy="24" r="14" fill="none" stroke="rgba(123,163,201,0.2)" strokeWidth="1" />
            <text
              x="24"
              y="30"
              textAnchor="middle"
              fontFamily="var(--font-patrick)"
              fontSize="16"
              fill="rgba(123,163,201,0.7)"
            >
              1¢
            </text>
          </svg>
          <div className="logo-text">yoowheresmymoney</div>
          <div className="logo-sub">welcome back, where&apos;d you leave off?</div>
        </div>
        <form className="auth-form" onSubmit={onSubmit}>
          {error && <div className="auth-error">{error}</div>}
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
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ marginBottom: "12px" }}
          />
          <button type="submit" className="btn-primary">
            Log In
          </button>
          <div className="auth-switch">
            Don&apos;t have an account? <Link href="/register">Sign up</Link>
          </div>
        </form>
      </div>
    </Panel>
  );
}
