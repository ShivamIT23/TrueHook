export * from "@/lib/types";

// Application Types
export interface Application {
  id: string;
  name: string;
  description: string;
  logo_url?: string;
  created_at: string;
}

export interface CreateApplicationState {
  success: boolean;
  message?: string;
  errors?: {
    name?: string[];
    description?: string[];
    logo_url?: string[];
    _form?: string[];
  };
  application?: Application;
}

export const initialCreateApplicationState: CreateApplicationState = {
  success: false,
};

export interface UpdateApplicationState {
  success: boolean;
  message?: string;
  errors?: {
    name?: string[];
    description?: string[];
    logo_url?: string[];
    _form?: string[];
  };
  application?: Application;
}

export const initialUpdateApplicationState: UpdateApplicationState = {
  success: false,
};

// Endpoint Types
export interface Endpoint {
  id: string;
  application_id?: string;
  url: string;
  secret_encrypted?: string;
  enabled: boolean;
  event_types?: Array<{
    id: string | { Bytes?: number[] };
    name: string;
    description?: string | { String?: string };
  }>;
  event_type_ids?: string[];
  created_at: string;
}

export interface CreateEndpointState {
  success: boolean;
  message?: string;
  errors?: {
    url?: string[];
    secret?: string[];
    _form?: string[];
  };
  endpoint?: Endpoint;
}

export const initialCreateEndpointState: CreateEndpointState = {
  success: false,
};

export interface UpdateEndpointState {
  success: boolean;
  message?: string;
  errors?: {
    url?: string[];
    secret?: string[];
    _form?: string[];
  };
  endpoint?: Endpoint;
}

export const initialUpdateEndpointState: UpdateEndpointState = {
  success: false,
};

// Event Type Types
export interface EventType {
  id: string;
  application_id?: string;
  name: string;
  description: string;
  created_at: string;
}

export interface CreateEventTypeState {
  success: boolean;
  message?: string;
  errors?: {
    name?: string[];
    description?: string[];
    _form?: string[];
  };
  eventType?: EventType;
}

export const initialCreateEventTypeState: CreateEventTypeState = {
  success: false,
};

export interface UpdateEventTypeState {
  success: boolean;
  message?: string;
  errors?: {
    name?: string[];
    description?: string[];
    _form?: string[];
  };
  eventType?: EventType;
}

export const initialUpdateEventTypeState: UpdateEventTypeState = {
  success: false,
};

// Event Types
export interface DeliverySummary {
  id: string;
  endpoint_id: string;
  endpoint_url: string;
  status: string;
  attempts: number;
  created_at: string;
}

export interface EventItem {
  id: string;
  application_id: string;
  event_type_id: string;
  event_type_name: string;
  payload: Record<string, unknown>;
  deliveries_count?: number;
  created_at: string;
}

export interface EventDetail extends EventItem {
  deliveries?: DeliverySummary[];
}

export interface PublishEventState {
  success: boolean;
  message?: string;
  errors?: {
    event_type_id?: string[];
    payload?: string[];
    _form?: string[];
  };
  event?: EventDetail;
}

export const initialPublishEventState: PublishEventState = {
  success: false,
};

// Delivery Types
export interface DeliveryAttemptItem {
  id: string;
  delivery_id: string;
  attempt_number: number;
  request_headers?: Record<string, unknown>;
  response_status?: number | null;
  response_body?: string | null;
  error_message?: string | null;
  duration_ms?: number | null;
  created_at: string;
}

export interface DeliveryItem {
  id: string;
  event_id: string;
  endpoint_id: string;
  endpoint_url: string;
  event_type_name: string;
  status: string;
  attempts: number;
  next_attempt_at?: string | null;
  created_at: string;
}

export interface DeliveryDetail extends DeliveryItem {
  event_payload?: Record<string, unknown>;
  attempts_list?: DeliveryAttemptItem[];
}

export type Delivery = DeliveryItem;

// Developer API Key Types
export interface APIKeyRecord {
  id: string;
  api_key: string;
  user_id: string;
  api_credits_used: number;
  created_at: string;
  updated_at: string;
}
