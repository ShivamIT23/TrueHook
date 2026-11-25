import { useAuth } from "@/app/providers/AuthProvider";
import { useApplication } from "@/app/providers/ApplicationContext";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { MyAccountManager } from "./components/MyAccountManager";

export function MyAccountRoute() {
  const { user } = useAuth();
  const { selectedApp, applications } = useApplication();

  return (
    <ProtectedLayoutShell
      user={user}
      application={selectedApp}
      applications={applications}
    >
      <MyAccountManager user={user} />
    </ProtectedLayoutShell>
  );
}

export default MyAccountRoute;
