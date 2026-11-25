import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { SettingsManager } from "./components/SettingsManager";

export function SettingsRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <SettingsManager application={selectedApp} user={user} />
    </ProtectedLayoutShell>
  );
}

export default SettingsRoute;
