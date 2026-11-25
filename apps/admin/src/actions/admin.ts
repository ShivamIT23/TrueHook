import {
  fetchAdminApplicationDashboard,
  fetchAdminApplications,
  fetchAdminDeliveries,
  fetchAdminDelivery,
  fetchAdminEndpoints,
  fetchAdminEvent,
  fetchAdminEvents,
  fetchAdminEventTypes,
  fetchAdminStats,
  fetchAdminUsers,
  fetchSystemHealth,
} from "@/lib/api";
import type {
  AdminApplication,
  AdminApplicationDashboard,
  AdminDelivery,
  AdminDeliveryDetail,
  AdminEndpoint,
  AdminEvent,
  AdminEventDetail,
  AdminEventType,
  SystemHealthStatus,
  SystemStats,
  TenantUser,
} from "@/lib/types";

export async function getAdminStatsAction(): Promise<{
  stats?: SystemStats;
  error?: string;
}> {
  return await fetchAdminStats();
}

export async function getAdminUsersAction(): Promise<{
  users: TenantUser[];
  error?: string;
}> {
  return await fetchAdminUsers();
}

export async function getAdminApplicationsAction(): Promise<{
  applications: AdminApplication[];
  error?: string;
}> {
  return await fetchAdminApplications();
}

export async function getAdminApplicationDashboardAction(
  appId: string,
): Promise<{
  dashboard?: AdminApplicationDashboard;
  error?: string;
}> {
  return await fetchAdminApplicationDashboard(appId);
}

export async function getAdminEndpointsAction(): Promise<{
  endpoints: AdminEndpoint[];
  error?: string;
}> {
  return await fetchAdminEndpoints();
}

export async function getAdminEventsAction(
  limit = 50,
  offset = 0,
): Promise<{
  events: AdminEvent[];
  error?: string;
}> {
  return await fetchAdminEvents(limit, offset);
}

export async function getAdminEventAction(
  eventId: string,
): Promise<{
  detail?: AdminEventDetail;
  error?: string;
}> {
  return await fetchAdminEvent(eventId);
}

export async function getAdminDeliveriesAction(
  status = "",
  limit = 50,
  offset = 0,
): Promise<{
  deliveries: AdminDelivery[];
  error?: string;
}> {
  return await fetchAdminDeliveries(status, limit, offset);
}

export async function getAdminDeliveryAction(
  deliveryId: string,
): Promise<{
  detail?: AdminDeliveryDetail;
  error?: string;
}> {
  return await fetchAdminDelivery(deliveryId);
}

export async function getAdminEventTypesAction(): Promise<{
  eventTypes: AdminEventType[];
  error?: string;
}> {
  return await fetchAdminEventTypes();
}

export async function getSystemHealthAction(): Promise<SystemHealthStatus> {
  return await fetchSystemHealth();
}
