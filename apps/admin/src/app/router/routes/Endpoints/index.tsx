import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { EndpointsManager } from "./components/EndpointsManager";

export function EndpointsRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <EndpointsManager />
    </ProtectedLayoutShell>
  );
}
