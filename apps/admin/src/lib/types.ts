export interface AdminUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
  role?: string;
}

export interface BackendAuthData {
  admin: AdminUser;
  token: string;
}

export interface BackendResponse<T = unknown> {
  status: boolean;
  message: string;
  data?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

export interface AuthActionErrors {
  email?: string[];
  password?: string[];
  _form?: string[];
}

export interface AuthActionState {
  success: boolean;
  message?: string;
  errors?: AuthActionErrors;
  data?: unknown;
}

export interface TenantUser {
  id: string;
  name: string;
  email: string;
  logo_url: string;
  created_at: string;
}

export interface SystemHealthStatus {
  database?: string;
  nats?: string;
  workers?: string;
  timestamp?: string;
  apiStatus?: "operational" | "degraded" | "down";
  dbStatus?: "connected" | "degraded" | "down";
  latencyMs?: number;
  message?: string;
  checkedAt?: string;
}

export interface SystemStats {
  total_users: number;
  total_applications: number;
  total_endpoints: number;
  active_endpoints: number;
  disabled_endpoints: number;
  total_events: number;
  total_deliveries: number;
  successful_deliveries: number;
  failed_deliveries: number;
  retrying_deliveries: number;
  pending_deliveries: number;
  delivery_success_rate: number;
  avg_latency_ms: number;
  system_health: Record<string, string>;
  generated_at?: string;
}

export interface AdminApplication {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  name: string;
  description: string;
  logo_url: string;
  created_at: string;
  endpoints_count: number;
  events_count: number;
  deliveries_count: number;
}

export interface AdminEndpoint {
  id: string;
  application_id: string;
  application_name: string;
  user_email: string;
  url: string;
  enabled: boolean;
  created_at: string;
  subscribed_event_types: string[];
}

export interface AdminEvent {
  id: string;
  application_id: string;
  application_name: string;
  user_email: string;
  event_type_id: string;
  event_type_name: string;
  payload: unknown;
  created_at: string;
  deliveries_count: number;
}

export interface AdminEventDetail {
  event: AdminEvent;
  deliveries: AdminDelivery[];
}

export interface AdminDelivery {
  id: string;
  event_id: string;
  endpoint_id: string;
  application_id: string;
  application_name: string;
  endpoint_url: string;
  event_type_name: string;
  status: "success" | "failed" | "retrying" | "pending" | "delivering";
  attempts: number;
  next_attempt_at?: string;
  created_at: string;
}

export interface AdminDeliveryAttempt {
  id: string;
  attempt_number: number;
  request_headers?: Record<string, string>;
  response_status: number;
  response_body: string;
  error_message: string;
  duration_ms: number;
  created_at: string;
}

export interface AdminDeliveryDetail {
  delivery: AdminDelivery;
  event_payload: unknown;
  attempts: AdminDeliveryAttempt[];
}

export interface AdminEventType {
  id: string;
  application_id: string;
  application_name: string;
  name: string;
  description: string;
  created_at: string;
}

export interface AdminApplicationDashboard {
  application: AdminApplication;
  stats: SystemStats;
  endpoints: AdminEndpoint[];
  recent_events: AdminEvent[];
  recent_deliveries: AdminDelivery[];
}
