import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { DashboardManager } from "./components/DashboardManager";

export function DashboardRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <DashboardManager />
    </ProtectedLayoutShell>
  );
}
