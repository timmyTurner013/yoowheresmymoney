"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Panel from "@/components/Panel";
import NavBar from "@/components/NavBar";
import { useAuth } from "@/components/AuthProvider";
import { logout } from "@/lib/auth";
import { updateUser } from "@/lib/storage";
import { getCurrency } from "@/lib/currencies";

function Icon({ name }: { name: string }) {
  const common = { fill: "none", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "profile":
      return <svg {...common}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case "lock":
      return <svg {...common}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;
    case "currency":
      return <svg {...common}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
    case "calendar":
      return <svg {...common}><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case "budget":
      return <svg {...common}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case "tag":
      return <svg {...common}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>;
    case "repeat":
      return <svg {...common}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>;
    case "moon":
      return <svg {...common}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
    default:
      return null;
  }
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setDarkMode(user.darkMode);
  }, [user, loading, router]);

  if (loading || !user) {
    return <Panel><div className="flex-1 flex items-center justify-center" style={{ color: "var(--text-muted)" }}>loading...</div></Panel>;
  }

  function toggleDark() {
    if (!user) return;
    const next = !darkMode;
    setDarkMode(next);
    updateUser(user.id, { darkMode: next });
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    refresh();
  }

  function onLogout() {
    logout();
    refresh();
    router.replace("/login");
  }

  const cur = getCurrency(user.currency);

  return (
    <Panel>
      <div className="top-accent" />
      <div className="page-title">
        <div className="title-icon" style={{ background: "rgba(var(--cat-food),0.1)" }}>
          <svg stroke="rgba(var(--cat-food),0.9)" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </div>
        Settings
      </div>

      <div className="settings-scroll">
        <div className="settings-section">
          <div className="settings-section-title">ACCOUNT</div>
          <Link href="/settings/profile" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--cat-groceries),0.1)", color: "rgba(var(--cat-groceries),0.9)" }}>
                <Icon name="profile" />
              </div>
              <div className="setting-info">
                <h4>Profile</h4>
                <p>{user.fullName} · {user.email}</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
          <Link href="/settings/security" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--c-expense),0.1)", color: "rgba(var(--c-expense),0.9)" }}>
                <Icon name="lock" />
              </div>
              <div className="setting-info">
                <h4>Login & Security</h4>
                <p>Change password or email (requires OTP)</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
        </div>

        <div className="settings-section">
          <div className="settings-section-title">PREFERENCES</div>
          <Link href="/settings/currency" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--c-income),0.1)", color: "rgba(var(--c-income),0.9)" }}>
                <Icon name="currency" />
              </div>
              <div className="setting-info">
                <h4>Currency</h4>
                <p>{cur.symbol} {cur.name}</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
          <Link href="/settings/month" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--cat-food),0.1)", color: "rgba(var(--cat-food),0.9)" }}>
                <Icon name="calendar" />
              </div>
              <div className="setting-info">
                <h4>Month Setup</h4>
                <p>Start day: {user.monthStartDay} · starts with {cur.symbol} {user.monthlyStartingAmount}</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
          <Link href="/settings/budget" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--c-expense),0.08)", color: "rgba(var(--c-expense),0.8)" }}>
                <Icon name="budget" />
              </div>
              <div className="setting-info">
                <h4>Budget Limit</h4>
                <p>{user.monthlyBudgetLimit ? `${cur.symbol} ${user.monthlyBudgetLimit}` : "Not set"}</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
          <Link href="/settings/recurring" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--cat-bills),0.1)", color: "rgba(var(--cat-bills),0.9)" }}>
                <Icon name="repeat" />
              </div>
              <div className="setting-info">
                <h4>Recurring Entries</h4>
                <p>Monthly auto-logged entries</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
          <Link href="/settings/categories" className="setting-item">
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--c-action),0.1)", color: "rgba(var(--c-action),0.9)" }}>
                <Icon name="tag" />
              </div>
              <div className="setting-info">
                <h4>Categories</h4>
                <p>Manage custom categories</p>
              </div>
            </div>
            <div className="setting-arrow">›</div>
          </Link>
        </div>

        <div className="settings-section">
          <div className="settings-section-title">APPEARANCE</div>
          <div className="setting-item" onClick={toggleDark}>
            <div className="setting-left">
              <div className="setting-icon" style={{ background: "rgba(var(--c-avatar),0.1)", color: "rgba(var(--c-avatar),0.9)" }}>
                <Icon name="moon" />
              </div>
              <div className="setting-info">
                <h4>Dark Mode</h4>
                <p>Easier on the eyes at night</p>
              </div>
            </div>
            <div className={`toggle-switch ${darkMode ? "on" : ""}`} />
          </div>
        </div>

        <div style={{ textAlign: "center", padding: "16px 22px 20px" }}>
          <button
            onClick={onLogout}
            style={{
              fontSize: "12px",
              color: "var(--text-faint)",
              cursor: "pointer",
              background: "none",
              border: "none",
              padding: "6px 12px",
              borderRadius: "6px",
              transition: "color 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = "rgba(var(--c-expense), 0.8)")}
            onMouseOut={(e) => (e.currentTarget.style.color = "var(--text-faint)")}
          >
            Log out
          </button>
        </div>
      </div>

      <NavBar />
    </Panel>
  );
}
