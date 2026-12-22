import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { OverviewManager } from "./components/OverviewManager";

export function OverviewRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <OverviewManager />
    </ProtectedLayoutShell>
  );
}
