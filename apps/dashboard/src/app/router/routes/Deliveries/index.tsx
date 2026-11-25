import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { DeliveriesManager } from "./components/DeliveriesManager";

export function DeliveriesRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <DeliveriesManager application={selectedApp} />
    </ProtectedLayoutShell>
  );
}

export default DeliveriesRoute;
