import { getAuthToken } from "@/lib/session";
import type { APIKeyRecord } from "@/types";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

interface BackendResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T | null;
  error: {
    message?: string;
    code?: string;
  } | null;
}

interface RawAPIKey {
  id?: string;
  api_key?: string;
  user_id?: string;
  api_credits_used?: number;
  created_at?: string;
  updated_at?: string;
}

interface RawAPIKeyListData {
  apis?: RawAPIKey[];
}

function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function normalizeAPIKey(raw: RawAPIKey): APIKeyRecord {
  return {
    id: raw.id || "",
    api_key: raw.api_key || "",
    user_id: raw.user_id || "",
    api_credits_used:
      typeof raw.api_credits_used === "number" ? raw.api_credits_used : 0,
    created_at: raw.created_at || "",
    updated_at: raw.updated_at || "",
  };
}

export async function getAPIKeys(): Promise<{
  success: boolean;
  apis: APIKeyRecord[];
  error?: string;
}> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, apis: [], error: "Not authenticated" };
    }

    const res = await fetch(`${BACKEND_URL}/api/v1/api`, {
      method: "GET",
      headers: authHeaders(),
      cache: "no-store",
    });

    const body = (await res.json()) as BackendResponse<RawAPIKeyListData>;
    if (!res.ok || !body.status) {
      return {
        success: false,
        apis: [],
        error:
          body.error?.message || body.message || "Failed to fetch API keys",
      };
    }

    const list = Array.isArray(body.data?.apis) ? body.data.apis : [];
    return {
      success: true,
      apis: list.map(normalizeAPIKey),
    };
  } catch (err) {
    return {
      success: false,
      apis: [],
      error: err instanceof Error ? err.message : "Failed to fetch API keys",
    };
  }
}

export async function createAPIKey(): Promise<{
  success: boolean;
  message?: string;
  api?: APIKeyRecord;
  error?: string;
}> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: "Not authenticated" };
    }

    const res = await fetch(`${BACKEND_URL}/api/v1/api`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({}),
    });

    const body = (await res.json()) as BackendResponse<RawAPIKey>;
    if (!res.ok || !body.status || !body.data) {
      return {
        success: false,
        error:
          body.error?.message || body.message || "Failed to create API key",
      };
    }

    return {
      success: true,
      message: body.message || "API key created successfully",
      api: normalizeAPIKey(body.data),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create API key",
    };
  }
}

export async function regenerateAPIKey(id: string): Promise<{
  success: boolean;
  message?: string;
  api?: APIKeyRecord;
  error?: string;
}> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: "Not authenticated" };
    }

    const res = await fetch(`${BACKEND_URL}/api/v1/api/${id}/regenerate`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({}),
    });

    const body = (await res.json()) as BackendResponse<RawAPIKey>;
    if (!res.ok || !body.status || !body.data) {
      return {
        success: false,
        error:
          body.error?.message ||
          body.message ||
          "Failed to regenerate API key",
      };
    }

    return {
      success: true,
      message: body.message || "API key regenerated successfully",
      api: normalizeAPIKey(body.data),
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to regenerate API key",
    };
  }
}

export async function deleteAPIKey(id: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: "Not authenticated" };
    }

    const res = await fetch(`${BACKEND_URL}/api/v1/api/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    const body = (await res.json()) as BackendResponse<RawAPIKey>;
    if (!res.ok || !body.status) {
      return {
        success: false,
        error:
          body.error?.message || body.message || "Failed to delete API key",
      };
    }

    return {
      success: true,
      message: body.message || "API key deleted successfully",
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete API key",
    };
  }
}
