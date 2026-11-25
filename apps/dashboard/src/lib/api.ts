import { clearAuthSession, getAuthToken, setAuthSession } from "./session";
import type { AuthUser, BackendAuthData, BackendResponse } from "./types";
import type {
  Application,
  Delivery,
  Endpoint,
  EventType,
  EventItem,
} from "@/types";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "";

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

// --- Auth APIs ---
export async function apiSignIn(email: string, pass: string): Promise<{
  success: boolean;
  user?: AuthUser;
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass }),
    });

    const body = (await res.json()) as BackendResponse<BackendAuthData>;
    if (!res.ok || !body.status || !body.data) {
      return {
        success: false,
        error:
          body.error?.message ||
          body.message ||
          "Authentication failed. Please verify your credentials.",
      };
    }

    setAuthSession(body.data.token, body.data.user);
    return { success: true, user: body.data.user };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to connect to auth service",
    };
  }
}

export async function apiSignUp(
  name: string,
  email: string,
  pass: string,
): Promise<{
  success: boolean;
  user?: AuthUser;
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password: pass }),
    });

    const body = (await res.json()) as BackendResponse<BackendAuthData>;
    if (!res.ok || !body.status || !body.data) {
      return {
        success: false,
        error:
          body.error?.message ||
          body.message ||
          "Registration failed. Please check your details.",
      };
    }

    setAuthSession(body.data.token, body.data.user);
    return { success: true, user: body.data.user };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to connect to auth service",
    };
  }
}

export function apiSignOut(): void {
  clearAuthSession();
}

// --- Application APIs ---
export async function apiGetApplications(): Promise<Application[]> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application`, {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as BackendResponse<{ applications: Application[] } | Application[]>;
    if (Array.isArray(body.data)) return body.data;
    if (body.data && "applications" in body.data) return body.data.applications;
    return [];
  } catch {
    return [];
  }
}

export async function apiCreateApplication(name: string, description?: string): Promise<{ success: boolean; application?: Application; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name, description }),
    });
    const body = (await res.json()) as BackendResponse<{ application: Application }>;
    if (!res.ok || !body.status || !body.data) {
      return { success: false, error: body.error?.message || "Failed to create application" };
    }
    return { success: true, application: body.data.application };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create application" };
  }
}

export async function apiUpdateApplication(
  id: string,
  name: string,
  description?: string,
  logo_url?: string
): Promise<{ success: boolean; application?: Application; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ id, name, description, logo_url: logo_url || undefined }),
    });
    const body = (await res.json()) as BackendResponse<{ application: Application } | Application>;
    if (!res.ok || !body.status || !body.data) {
      return { success: false, error: body.error?.message || body.message || "Failed to update application" };
    }
    const app = "application" in body.data ? body.data.application : body.data;
    return { success: true, application: app };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to update application" };
  }
}

export async function apiDeleteApplication(appId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return { success: res.ok };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to delete" };
  }
}

// --- Endpoints APIs ---
export async function apiGetEndpoints(appId: string): Promise<Endpoint[]> {
  if (!appId) return [];
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/endpoints`, {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as BackendResponse<{ endpoints: Endpoint[] }>;
    return body.data?.endpoints || [];
  } catch {
    return [];
  }
}

export async function apiCreateEndpoint(appId: string, payload: Partial<Endpoint>): Promise<{ success: boolean; endpoint?: Endpoint; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/endpoints`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const body = (await res.json()) as BackendResponse<{ endpoint: Endpoint }>;
    if (!res.ok || !body.status) {
      return { success: false, error: body.error?.message || "Failed to create endpoint" };
    }
    return { success: true, endpoint: body.data?.endpoint };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export async function apiUpdateEndpoint(appId: string, endpointId: string, payload: Partial<Endpoint>): Promise<{ success: boolean; endpoint?: Endpoint; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/endpoints/${endpointId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const body = (await res.json()) as BackendResponse<{ endpoint: Endpoint }>;
    if (!res.ok || !body.status) {
      return { success: false, error: body.error?.message || "Failed to update endpoint" };
    }
    return { success: true, endpoint: body.data?.endpoint };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export async function apiDeleteEndpoint(appId: string, endpointId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/endpoints/${endpointId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return { success: res.ok };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

// --- Event Types APIs ---
export async function apiGetEventTypes(appId: string): Promise<EventType[]> {
  if (!appId) return [];
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/event-types`, {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as BackendResponse<{ event_types: EventType[] }>;
    return body.data?.event_types || [];
  } catch {
    return [];
  }
}

export async function apiCreateEventType(appId: string, payload: { name: string; description?: string; schema?: any }): Promise<{ success: boolean; event_type?: EventType; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/event-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const body = (await res.json()) as BackendResponse<{ event_type: EventType }>;
    if (!res.ok || !body.status) {
      return { success: false, error: body.error?.message || "Failed to create event type" };
    }
    return { success: true, event_type: body.data?.event_type };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export async function apiUpdateEventType(appId: string, eventTypeId: string, payload: { name: string; description?: string; schema?: any }): Promise<{ success: boolean; event_type?: EventType; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/event-types/${eventTypeId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const body = (await res.json()) as BackendResponse<{ event_type: EventType }>;
    if (!res.ok || !body.status) {
      return { success: false, error: body.error?.message || "Failed to update event type" };
    }
    return { success: true, event_type: body.data?.event_type };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export async function apiDeleteEventType(appId: string, eventTypeId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/event-types/${eventTypeId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return { success: res.ok };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

// --- Events APIs ---
export async function apiGetEvents(appId: string): Promise<EventItem[]> {
  if (!appId) return [];
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/events`, {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as BackendResponse<{ events: EventItem[] }>;
    return body.data?.events || [];
  } catch {
    return [];
  }
}

export async function apiPublishEvent(appId: string, payload: { event_type_id: string; payload: any }): Promise<{ success: boolean; event?: EventItem; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/events`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const body = (await res.json()) as BackendResponse<{ event: EventItem }>;
    if (!res.ok || !body.status) {
      return { success: false, error: body.error?.message || "Failed to publish event" };
    }
    return { success: true, event: body.data?.event };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

// --- Deliveries APIs ---
export async function apiGetDeliveries(appId: string): Promise<Delivery[]> {
  if (!appId) return [];
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/deliveries`, {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as BackendResponse<{ deliveries: Delivery[] }>;
    return body.data?.deliveries || [];
  } catch {
    return [];
  }
}

export async function apiRetryDelivery(appId: string, deliveryId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/application/${appId}/deliveries/${deliveryId}/retry`, {
      method: "POST",
      headers: authHeaders(),
    });
    return { success: res.ok };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}
