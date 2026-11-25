import type { AuthUser } from "@/lib/types";
import type { Application } from "@/types";

export const AUTH_TOKEN_KEY = "truehook_token";
export const USER_KEY = "truehook_user";
export const SELECTED_APP_KEY = "truehook_selected_app";
export const SELECTED_APP_ID_KEY = "truehook_selected_app_id";

export function setAuthSession(token: string, user: AuthUser): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(SELECTED_APP_KEY);
    localStorage.removeItem(SELECTED_APP_ID_KEY);
  } catch {
    // ignore
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setSelectedAppSession(app: Application): void {
  try {
    localStorage.setItem(SELECTED_APP_KEY, JSON.stringify(app));
    localStorage.setItem(SELECTED_APP_ID_KEY, app.id);
  } catch {
    // ignore
  }
}

export function getSelectedAppSession(): Application | null {
  try {
    const raw = localStorage.getItem(SELECTED_APP_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Application;
  } catch {
    return null;
  }
}

export function getSelectedAppId(): string | null {
  try {
    return localStorage.getItem(SELECTED_APP_ID_KEY);
  } catch {
    return null;
  }
}

export function clearSelectedAppSession(): void {
  try {
    localStorage.removeItem(SELECTED_APP_KEY);
    localStorage.removeItem(SELECTED_APP_ID_KEY);
  } catch {
    // ignore
  }
}
