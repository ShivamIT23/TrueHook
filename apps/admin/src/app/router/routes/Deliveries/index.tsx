import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { DeliveriesManager } from "./components/DeliveriesManager";

export function DeliveriesRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <DeliveriesManager />
    </ProtectedLayoutShell>
  );
}
