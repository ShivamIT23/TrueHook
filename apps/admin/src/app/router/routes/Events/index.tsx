import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { EventsManager } from "./components/EventsManager";

export function EventsRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <EventsManager />
    </ProtectedLayoutShell>
  );
}
