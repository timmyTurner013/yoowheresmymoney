"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSubLayout from "@/components/SettingsSubLayout";
import { useAuth } from "@/components/AuthProvider";
import { addCategory, deleteCategory, getCategories } from "@/lib/storage";
import { Category } from "@/lib/types";

const PALETTE = [
  { label: "Red", color: "231,76,60" },
  { label: "Orange", color: "230,126,34" },
  { label: "Yellow", color: "241,196,15" },
  { label: "Green", color: "90,158,110" },
  { label: "Teal", color: "52,152,219" },
  { label: "Blue", color: "123,163,201" },
  { label: "Purple", color: "155,89,182" },
  { label: "Pink", color: "232,67,147" },
  { label: "Gray", color: "149,165,166" },
];

export default function CategoriesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [color, setColor] = useState(PALETTE[0].color);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    setCategories(getCategories(user.id));
  }, [user, loading, router]);

  function refreshList() {
    if (user) setCategories(getCategories(user.id));
  }

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !emoji.trim()) return;
    addCategory(user.id, { name: name.trim(), emoji: emoji.trim(), color });
    setName("");
    setEmoji("");
    setShowForm(false);
    refreshList();
  }

  function onDelete(id: string) {
    deleteCategory(id);
    refreshList();
  }

  if (!user) return null;

  return (
    <SettingsSubLayout title="Categories" iconColor="123,163,201">
      <div className="settings-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div className="settings-section-title">YOUR CATEGORIES</div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="add-btn"
            style={{ border: "none" }}
          >
            {showForm ? "Cancel" : "+ New"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={onAdd} style={{ padding: "10px", background: "var(--bg-soft)", borderRadius: "10px", marginBottom: "10px" }}>
            <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
              <input className="form-input" placeholder="Emoji (e.g. 🐶)" value={emoji} onChange={(e) => setEmoji(e.target.value)} required style={{ width: "90px", textAlign: "center" }} />
              <input className="form-input" placeholder="Name (e.g. Pet)" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "8px" }}>
              {PALETTE.map((p) => (
                <div
                  key={p.color}
                  onClick={() => setColor(p.color)}
                  style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: `rgba(${p.color}, 0.3)`,
                    border: color === p.color ? `2.5px solid rgba(${p.color}, 1)` : "2px solid transparent",
                    cursor: "pointer",
                  }}
                  title={p.label}
                />
              ))}
            </div>
            <button type="submit" className="btn-primary" style={{ padding: "8px", fontSize: "13px" }}>Add Category</button>
          </form>
        )}

        {categories.map((c) => (
          <div key={c.id} className="setting-item" style={{ background: `rgba(${c.color}, 0.04)`, border: `1px solid rgba(${c.color}, 0.18)` }}>
            <div className="setting-left">
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: `rgba(${c.color}, 0.12)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>{c.emoji}</div>
              <div className="setting-info">
                <h4 style={{ color: `rgba(${c.color}, 1)` }}>{c.name}</h4>
                <p>{c.isDefault ? "Default category" : "Custom"}</p>
              </div>
            </div>
            {!c.isDefault && (
              <button
                onClick={() => onDelete(c.id)}
                style={{ background: "none", border: "none", color: "rgba(var(--c-expense),0.5)", cursor: "pointer", fontSize: "16px" }}
                aria-label="delete"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
    </SettingsSubLayout>
  );
}
