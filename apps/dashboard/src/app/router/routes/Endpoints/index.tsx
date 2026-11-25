import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { EndpointsManager } from "./components/EndpointsManager";

export function EndpointsRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <EndpointsManager application={selectedApp} />
    </ProtectedLayoutShell>
  );
}

export default EndpointsRoute;
