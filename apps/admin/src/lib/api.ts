import { clearAdminSession, getAdminToken, setAdminSession } from "./session";
import type {
  AdminApplication,
  AdminApplicationDashboard,
  AdminDelivery,
  AdminDeliveryDetail,
  AdminEndpoint,
  AdminEvent,
  AdminEventDetail,
  AdminEventType,
  AdminUser,
  BackendAuthData,
  BackendResponse,
  SystemHealthStatus,
  SystemStats,
  TenantUser,
} from "./types";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "";

function authHeaders(): Record<string, string> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function adminSignIn(
  email: string,
  pass: string,
): Promise<{ success: boolean; admin?: AdminUser; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/signin`, {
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

    setAdminSession(body.data.token, body.data.admin);
    return { success: true, admin: body.data.admin };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Network error connecting to operator service.",
    };
  }
}

export function adminSignOut(): void {
  clearAdminSession();
}

export async function fetchAdminStats(): Promise<{
  stats?: SystemStats;
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/stats`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { error: `Failed to fetch system stats: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<SystemStats>;
    return { stats: body.data };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Network error fetching stats.",
    };
  }
}

export async function fetchAdminUsers(): Promise<{
  users: TenantUser[];
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/users`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { users: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { users: [], error: `Failed to fetch users: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<{ users: TenantUser[] }>;
    return { users: body.data?.users || [] };
  } catch (err) {
    return {
      users: [],
      error:
        err instanceof Error ? err.message : "Network error fetching users.",
    };
  }
}

export async function fetchAdminApplications(): Promise<{
  applications: AdminApplication[];
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/applications`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { applications: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { applications: [], error: `Failed to fetch applications: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminApplication[]>;
    return { applications: body.data || [] };
  } catch (err) {
    return {
      applications: [],
      error:
        err instanceof Error ? err.message : "Network error fetching applications.",
    };
  }
}

export async function fetchAdminApplicationDashboard(
  appId: string,
): Promise<{
  dashboard?: AdminApplicationDashboard;
  error?: string;
}> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/v1/admin/applications/${encodeURIComponent(appId)}/dashboard`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { error: `Failed to fetch application dashboard: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminApplicationDashboard>;
    return { dashboard: body.data };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Network error fetching application dashboard.",
    };
  }
}

export async function fetchAdminEndpoints(): Promise<{
  endpoints: AdminEndpoint[];
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/endpoints`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { endpoints: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { endpoints: [], error: `Failed to fetch endpoints: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminEndpoint[]>;
    return { endpoints: body.data || [] };
  } catch (err) {
    return {
      endpoints: [],
      error:
        err instanceof Error ? err.message : "Network error fetching endpoints.",
    };
  }
}

export async function fetchAdminEvents(
  limit = 50,
  offset = 0,
): Promise<{
  events: AdminEvent[];
  error?: string;
}> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/v1/admin/events?limit=${limit}&offset=${offset}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { events: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { events: [], error: `Failed to fetch events: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminEvent[]>;
    return { events: body.data || [] };
  } catch (err) {
    return {
      events: [],
      error:
        err instanceof Error ? err.message : "Network error fetching events.",
    };
  }
}

export async function fetchAdminEvent(
  eventId: string,
): Promise<{
  detail?: AdminEventDetail;
  error?: string;
}> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/v1/admin/events/${encodeURIComponent(eventId)}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { error: `Failed to fetch event: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminEventDetail>;
    return { detail: body.data };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Network error fetching event.",
    };
  }
}

export async function fetchAdminDeliveries(
  status = "",
  limit = 50,
  offset = 0,
): Promise<{
  deliveries: AdminDelivery[];
  error?: string;
}> {
  try {
    const statusParam = status ? `&status=${encodeURIComponent(status)}` : "";
    const res = await fetch(
      `${BASE_URL}/api/v1/admin/deliveries?limit=${limit}&offset=${offset}${statusParam}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { deliveries: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { deliveries: [], error: `Failed to fetch deliveries: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminDelivery[]>;
    return { deliveries: body.data || [] };
  } catch (err) {
    return {
      deliveries: [],
      error:
        err instanceof Error ? err.message : "Network error fetching deliveries.",
    };
  }
}

export async function fetchAdminDelivery(
  deliveryId: string,
): Promise<{
  detail?: AdminDeliveryDetail;
  error?: string;
}> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/v1/admin/deliveries/${encodeURIComponent(deliveryId)}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { error: `Failed to fetch delivery: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminDeliveryDetail>;
    return { detail: body.data };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Network error fetching delivery.",
    };
  }
}

export async function fetchAdminEventTypes(): Promise<{
  eventTypes: AdminEventType[];
  error?: string;
}> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/event-types`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
      clearAdminSession();
      return { eventTypes: [], error: "Session expired. Please sign in again." };
    }

    if (!res.ok) {
      return { eventTypes: [], error: `Failed to fetch event types: HTTP ${res.status}` };
    }

    const body = (await res.json()) as BackendResponse<AdminEventType[]>;
    return { eventTypes: body.data || [] };
  } catch (err) {
    return {
      eventTypes: [],
      error:
        err instanceof Error ? err.message : "Network error fetching event types.",
    };
  }
}

export async function fetchSystemHealth(): Promise<SystemHealthStatus> {
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/health`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!res.ok) {
      return {
        database: "unhealthy",
        nats: "unhealthy",
        workers: "unhealthy",
        apiStatus: "degraded",
        timestamp: new Date().toISOString(),
      };
    }

    const body = (await res.json()) as BackendResponse<SystemStats>;
    const health = body.data?.system_health || {};
    return {
      database: health.database || "healthy",
      nats: health.nats || "healthy",
      workers: health.workers || "healthy",
      apiStatus: "operational",
      timestamp: body.data?.generated_at || new Date().toISOString(),
    };
  } catch (_err) {
    return {
      database: "unhealthy",
      nats: "unhealthy",
      workers: "unhealthy",
      apiStatus: "down",
      timestamp: new Date().toISOString(),
    };
  }
}
