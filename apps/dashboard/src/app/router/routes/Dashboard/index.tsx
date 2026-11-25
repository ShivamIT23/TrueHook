import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { DashboardOverview } from "./components/DashboardOverview";

export function DashboardRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <DashboardOverview user={user} application={selectedApp} />
    </ProtectedLayoutShell>
  );
}

export default DashboardRoute;
