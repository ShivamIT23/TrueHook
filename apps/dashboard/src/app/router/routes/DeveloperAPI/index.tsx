import { useApplication } from "@/app/providers/ApplicationContext";
import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { DeveloperAPIManager } from "./components/DeveloperAPIManager";

export function DeveloperAPIRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <DeveloperAPIManager application={selectedApp} />
    </ProtectedLayoutShell>
  );
}

export default DeveloperAPIRoute;
