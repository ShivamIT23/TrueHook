import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { ApplicationsManager } from "./components/ApplicationsManager";

export function ApplicationsRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <ApplicationsManager />
    </ProtectedLayoutShell>
  );
}
