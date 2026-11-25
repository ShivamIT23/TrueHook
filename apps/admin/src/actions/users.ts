import { fetchAdminUsers, fetchSystemHealth } from "@/lib/api";
import type { SystemHealthStatus, TenantUser } from "@/lib/types";

export async function getAdminUsersAction(): Promise<{
  users: TenantUser[];
  error?: string;
}> {
  return await fetchAdminUsers();
}

export async function getSystemHealthAction(): Promise<SystemHealthStatus> {
  return await fetchSystemHealth();
}
