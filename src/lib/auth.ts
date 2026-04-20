"use client";

import {
  createUser,
  getPendingOtp,
  getSessionUserId,
  getUserByEmail,
  getUserById,
  hashPassword,
  setPendingOtp,
  setSessionUserId,
  updateUser,
  generateOtp,
} from "./storage";
import { User, PendingOTP } from "./types";

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: User;
}

export function login(email: string, password: string): AuthResult {
  const user = getUserByEmail(email);
  if (!user) return { ok: false, error: "No account with that email" };
  if (user.passwordHash !== hashPassword(password)) {
    return { ok: false, error: "Wrong password" };
  }
  setSessionUserId(user.id);
  return { ok: true, user };
}

export function register(params: {
  fullName: string;
  email: string;
  password: string;
}): AuthResult {
  if (getUserByEmail(params.email)) {
    return { ok: false, error: "An account with that email already exists" };
  }
  if (params.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters" };
  }
  const user = createUser({
    fullName: params.fullName,
    email: params.email,
    passwordHash: hashPassword(params.password),
  });
  setSessionUserId(user.id);
  return { ok: true, user };
}

export function logout(): void {
  setSessionUserId(null);
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const id = getSessionUserId();
  if (!id) return null;
  return getUserById(id);
}

/**
 * Request email or password change — generates OTP, stores pending state.
 * In production, the OTP would be emailed. Locally, we show it to user.
 */
export function requestCredentialChange(
  userId: string,
  purpose: "email-change" | "password-change",
  newValue: string
): { ok: boolean; otp?: string; error?: string } {
  const user = getUserById(userId);
  if (!user) return { ok: false, error: "User not found" };

  if (purpose === "email-change") {
    const existing = getUserByEmail(newValue);
    if (existing && existing.id !== userId) {
      return { ok: false, error: "Email already in use" };
    }
  }
  if (purpose === "password-change") {
    if (newValue.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters" };
    }
  }

  const code = generateOtp();
  const otp: PendingOTP = {
    userId,
    code,
    purpose,
    newValue,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  };
  setPendingOtp(otp);
  return { ok: true, otp: code };
}

export function verifyOtpAndApplyChange(
  code: string
): { ok: boolean; error?: string } {
  const pending = getPendingOtp();
  if (!pending) return { ok: false, error: "No pending verification" };
  if (new Date(pending.expiresAt).getTime() < Date.now()) {
    setPendingOtp(null);
    return { ok: false, error: "Code expired — request a new one" };
  }
  if (pending.code !== code) {
    return { ok: false, error: "Wrong code" };
  }

  if (pending.purpose === "email-change") {
    updateUser(pending.userId, { email: pending.newValue });
  } else if (pending.purpose === "password-change") {
    updateUser(pending.userId, { passwordHash: hashPassword(pending.newValue) });
  }

  setPendingOtp(null);
  return { ok: true };
}
