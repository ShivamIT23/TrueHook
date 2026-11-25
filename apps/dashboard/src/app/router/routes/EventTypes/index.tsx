import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { EventTypesManager } from "./components/EventTypesManager";

export function EventTypesRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <EventTypesManager application={selectedApp} />
    </ProtectedLayoutShell>
  );
}

export default EventTypesRoute;
