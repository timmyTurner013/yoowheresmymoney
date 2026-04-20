"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { updateUser } from "@/lib/storage";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [fullName, setFullName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setFullName(user.fullName);
  }, [user, loading, router]);

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    updateUser(user.id, { fullName: fullName.trim() });
    refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  if (!user) return null;

  return (
    <SettingsSubLayout title="Profile" iconColor="155,89,182">
      <form onSubmit={onSave}>
        <div className="form-group">
          <div className="form-label">FULL NAME</div>
          <input
            className="form-input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <div className="form-label">EMAIL (change via Security)</div>
          <input className="form-input" value={user.email} disabled style={{ opacity: 0.7 }} />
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
