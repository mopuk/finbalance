"use client";

import { useSyncExternalStore } from "react";
import type { AuthState, UserProfile } from "./types";

const AUTH_STORAGE_KEY = "finbalance_auth_state_v1";
const AUTH_EVENT_NAME = "finbalance:auth-change";

export const DEFAULT_DEMO_USER: UserProfile = {
  username: "MopuK",
  email: "mopuk@finbalance.ru",
  role: "Пользователь",
  registeredAt: "14.09.2025",
};

const DEFAULT_GUEST_STATE: AuthState = {
  isAuthenticated: false,
  user: DEFAULT_DEMO_USER,
};

let cachedRaw: string | null = null;
let cachedSnapshot: AuthState = DEFAULT_GUEST_STATE;

function readAuthSnapshot(): AuthState {
  if (typeof window === "undefined") {
    return DEFAULT_GUEST_STATE;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = DEFAULT_GUEST_STATE;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<AuthState>;
    cachedSnapshot = {
      isAuthenticated: Boolean(parsed.isAuthenticated),
      user: parsed.user
        ? {
            username: parsed.user.username || DEFAULT_DEMO_USER.username,
            email: parsed.user.email || DEFAULT_DEMO_USER.email,
            role: parsed.user.role || DEFAULT_DEMO_USER.role,
            registeredAt:
              parsed.user.registeredAt || DEFAULT_DEMO_USER.registeredAt,
          }
        : DEFAULT_DEMO_USER,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_GUEST_STATE;
  }
}

function writeAuthState(nextState: AuthState): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(nextState);
  cachedRaw = serialized;
  cachedSnapshot = nextState;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(AUTH_EVENT_NAME, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(AUTH_EVENT_NAME, handler);
  };
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    subscribeAuth,
    readAuthSnapshot,
    () => DEFAULT_GUEST_STATE
  );
}

export function loginUser(identifier: string): AuthState {
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes("@");
  const username = isEmail
    ? trimmed.split("@")[0] || DEFAULT_DEMO_USER.username
    : trimmed || DEFAULT_DEMO_USER.username;
  const email = isEmail ? trimmed : DEFAULT_DEMO_USER.email;

  const current = readAuthSnapshot();
  const next: AuthState = {
    isAuthenticated: true,
    user: {
      ...current.user,
      username,
      email,
    },
  };
  writeAuthState(next);
  return next;
}

export function registerUser(username: string, email: string): AuthState {
  const today = new Date().toLocaleDateString("ru-RU");
  const next: AuthState = {
    isAuthenticated: true,
    user: {
      username: username.trim() || DEFAULT_DEMO_USER.username,
      email: email.trim() || DEFAULT_DEMO_USER.email,
      role: "Пользователь",
      registeredAt: today,
    },
  };
  writeAuthState(next);
  return next;
}

export function logoutUser(): void {
  const current = readAuthSnapshot();
  writeAuthState({
    isAuthenticated: false,
    user: current.user,
  });
}
