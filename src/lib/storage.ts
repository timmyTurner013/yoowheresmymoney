"use client";

import { v4 as uuidv4 } from "uuid";
import {
  Category,
  Entry,
  MonthlySummary,
  PendingOTP,
  RecurringEntry,
  User,
} from "./types";
import { DEFAULT_CATEGORIES } from "./categories";

// localStorage keys
const KEYS = {
  users: "ywm_users",
  entries: "ywm_entries",
  recurring: "ywm_recurring",
  summaries: "ywm_summaries",
  categories: "ywm_categories",
  session: "ywm_session",
  pendingOtp: "ywm_pending_otp",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Simple "hash" - NOT cryptographic, this is just for local demo
// In production (with Supabase), auth is handled server-side
export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const c = password.charCodeAt(i);
    hash = (hash << 5) - hash + c;
    hash |= 0;
  }
  return String(hash) + ":" + password.length;
}

// ==================== USERS ====================

export function getUsers(): User[] {
  return read<User[]>(KEYS.users, []);
}

export function saveUsers(users: User[]): void {
  write(KEYS.users, users);
}

export function getUserById(id: string): User | null {
  return getUsers().find((u) => u.id === id) ?? null;
}

export function getUserByEmail(email: string): User | null {
  return (
    getUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    ) ?? null
  );
}

export function updateUser(id: string, patch: Partial<User>): User | null {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  saveUsers(users);
  return users[idx];
}

export function createUser(params: {
  fullName: string;
  email: string;
  passwordHash: string;
}): User {
  const user: User = {
    id: uuidv4(),
    fullName: params.fullName,
    email: params.email,
    passwordHash: params.passwordHash,
    currency: "BDT",
    monthStartDay: 1,
    monthlyStartingAmount: 0,
    monthlyBudgetLimit: null,
    darkMode: false,
    globalBalance: 0,
    createdAt: new Date().toISOString(),
  };
  const users = getUsers();
  users.push(user);
  saveUsers(users);
  seedDefaultCategories(user.id);
  return user;
}

// ==================== SESSION ====================

export function getSessionUserId(): string | null {
  return read<string | null>(KEYS.session, null);
}

export function setSessionUserId(id: string | null): void {
  write(KEYS.session, id);
}

// ==================== OTP ====================

export function setPendingOtp(otp: PendingOTP | null): void {
  write(KEYS.pendingOtp, otp);
}

export function getPendingOtp(): PendingOTP | null {
  return read<PendingOTP | null>(KEYS.pendingOtp, null);
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ==================== ENTRIES ====================

export function getEntries(userId: string): Entry[] {
  const all = read<Entry[]>(KEYS.entries, []);
  return all.filter((e) => e.userId === userId);
}

export function saveEntries(entries: Entry[]): void {
  write(KEYS.entries, entries);
}

export function addEntry(
  userId: string,
  params: {
    type: "income" | "expense";
    amount: number;
    description: string;
    category: string;
    note?: string;
    entryDate: string;
  }
): Entry {
  const entry: Entry = {
    id: uuidv4(),
    userId,
    type: params.type,
    amount: params.amount,
    description: params.description,
    category: params.category,
    note: params.note,
    entryDate: params.entryDate,
    createdAt: new Date().toISOString(),
  };
  const all = read<Entry[]>(KEYS.entries, []);
  all.push(entry);
  saveEntries(all);
  return entry;
}

export function updateEntry(
  id: string,
  patch: Partial<Entry>
): Entry | null {
  const all = read<Entry[]>(KEYS.entries, []);
  const idx = all.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  saveEntries(all);
  return all[idx];
}

export function deleteEntry(id: string): void {
  const all = read<Entry[]>(KEYS.entries, []);
  saveEntries(all.filter((e) => e.id !== id));
}

export function getEntryById(id: string): Entry | null {
  const all = read<Entry[]>(KEYS.entries, []);
  return all.find((e) => e.id === id) ?? null;
}

// ==================== RECURRING ====================

export function getRecurring(userId: string): RecurringEntry[] {
  const all = read<RecurringEntry[]>(KEYS.recurring, []);
  return all.filter((r) => r.userId === userId);
}

export function saveRecurring(recurring: RecurringEntry[]): void {
  write(KEYS.recurring, recurring);
}

export function addRecurring(
  userId: string,
  params: Omit<RecurringEntry, "id" | "userId" | "createdAt">
): RecurringEntry {
  const r: RecurringEntry = {
    id: uuidv4(),
    userId,
    createdAt: new Date().toISOString(),
    ...params,
  };
  const all = read<RecurringEntry[]>(KEYS.recurring, []);
  all.push(r);
  saveRecurring(all);
  return r;
}

export function updateRecurring(
  id: string,
  patch: Partial<RecurringEntry>
): void {
  const all = read<RecurringEntry[]>(KEYS.recurring, []);
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return;
  all[idx] = { ...all[idx], ...patch };
  saveRecurring(all);
}

export function deleteRecurring(id: string): void {
  const all = read<RecurringEntry[]>(KEYS.recurring, []);
  saveRecurring(all.filter((r) => r.id !== id));
}

// ==================== CATEGORIES ====================

export function getCategories(userId: string): Category[] {
  const all = read<Category[]>(KEYS.categories, []);
  return all.filter((c) => c.userId === userId || c.isDefault);
}

export function saveCategories(categories: Category[]): void {
  write(KEYS.categories, categories);
}

export function seedDefaultCategories(userId: string): void {
  const all = read<Category[]>(KEYS.categories, []);
  const already = all.some((c) => c.userId === userId && c.isDefault);
  if (already) return;
  for (const c of DEFAULT_CATEGORIES) {
    all.push({ id: uuidv4(), userId, ...c });
  }
  saveCategories(all);
}

export function addCategory(
  userId: string,
  data: { name: string; emoji: string; color: string }
): Category {
  const cat: Category = {
    id: uuidv4(),
    userId,
    isDefault: false,
    ...data,
  };
  const all = read<Category[]>(KEYS.categories, []);
  all.push(cat);
  saveCategories(all);
  return cat;
}

export function deleteCategory(id: string): void {
  const all = read<Category[]>(KEYS.categories, []);
  saveCategories(all.filter((c) => c.id !== id));
}

// ==================== SUMMARIES ====================

export function getSummaries(userId: string): MonthlySummary[] {
  const all = read<MonthlySummary[]>(KEYS.summaries, []);
  return all.filter((s) => s.userId === userId);
}

export function addSummary(summary: Omit<MonthlySummary, "id" | "createdAt">): MonthlySummary {
  const s: MonthlySummary = {
    ...summary,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  const all = read<MonthlySummary[]>(KEYS.summaries, []);
  all.push(s);
  write(KEYS.summaries, all);
  return s;
}
