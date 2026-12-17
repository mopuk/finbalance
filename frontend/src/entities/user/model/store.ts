"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { AuthState, UserProfile } from "./types";

const AUTH_EVENT_NAME = "finbalance:auth-change";
const AUTH_API_PATH = `${process.env.NEXT_PUBLIC_API_PATH ?? "/api"}/auth`;

const INITIAL_AUTH_STATE: AuthState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
  error: null,
};

let cachedSnapshot = INITIAL_AUTH_STATE;
let initializationStarted = false;

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorMessage(data: unknown, fallback: string): string {
  if (!isRecord(data)) return fallback;
  if (typeof data.detail === "string") return data.detail;

  for (const value of Object.values(data)) {
    if (typeof value === "string") return value;
    if (Array.isArray(value) && typeof value[0] === "string") {
      return value[0];
    }
  }
  return fallback;
}

async function readResponse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function ensureSuccess(response: Response): Promise<unknown> {
  const data = await readResponse(response);
  if (!response.ok) {
    throw new AuthApiError(
      getErrorMessage(data, "Не удалось выполнить запрос."),
      response.status
    );
  }
  return data;
}

function parseUser(data: unknown): UserProfile {
  if (
    !isRecord(data) ||
    typeof data.id !== "number" ||
    typeof data.email !== "string" ||
    typeof data.date_joined !== "string"
  ) {
    throw new Error("Сервер вернул некорректные данные пользователя.");
  }

  return {
    id: data.id,
    email: data.email,
    dateJoined: data.date_joined,
  };
}

function updateAuthState(nextState: AuthState): void {
  cachedSnapshot = nextState;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT_NAME));
  }
}

function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_EVENT_NAME, callback);
  return () => window.removeEventListener(AUTH_EVENT_NAME, callback);
}

async function refreshSession(): Promise<void> {
  const response = await fetch(`${AUTH_API_PATH}/refresh/`, {
    method: "POST",
    credentials: "include",
  });
  await ensureSuccess(response);
}

async function requestCurrentUser(): Promise<UserProfile> {
  const request = () =>
    fetch(`${AUTH_API_PATH}/me/`, { credentials: "include" });
  let response = await request();

  if (response.status === 401) {
    await refreshSession();
    response = await request();
  }

  return parseUser(await ensureSuccess(response));
}

function beginSessionRequest(): void {
  updateAuthState({ ...cachedSnapshot, error: null });
}

function finishSessionRequest(user: UserProfile): void {
  updateAuthState({
    isAuthenticated: true,
    isLoading: false,
    user,
    error: null,
  });
}

export async function loginUser(email: string, password: string): Promise<void> {
  beginSessionRequest();
  const response = await fetch(`${AUTH_API_PATH}/login/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  finishSessionRequest(parseUser(await ensureSuccess(response)));
}

export async function registerUser(
  email: string,
  password: string
): Promise<void> {
  beginSessionRequest();
  const response = await fetch(`${AUTH_API_PATH}/register/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  finishSessionRequest(parseUser(await ensureSuccess(response)));
}

export async function logoutUser(): Promise<void> {
  try {
    let response = await fetch(`${AUTH_API_PATH}/logout/`, {
      method: "POST",
      credentials: "include",
    });
    if (response.status === 401) {
      await refreshSession();
      response = await fetch(`${AUTH_API_PATH}/logout/`, {
        method: "POST",
        credentials: "include",
      });
    }
    await ensureSuccess(response);
  } finally {
    updateAuthState({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      error: null,
    });
  }
}

async function initializeAuth(): Promise<void> {
  if (initializationStarted) return;
  initializationStarted = true;

  try {
    finishSessionRequest(await requestCurrentUser());
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      updateAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: null,
      });
      return;
    }

    updateAuthState({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      error:
        error instanceof Error
          ? error.message
          : "Не удалось проверить авторизацию.",
    });
  }
}

export function useAuth(): AuthState {
  const state = useSyncExternalStore(
    subscribeAuth,
    () => cachedSnapshot,
    () => INITIAL_AUTH_STATE
  );

  useEffect(() => {
    void initializeAuth();
  }, []);

  return state;
}
