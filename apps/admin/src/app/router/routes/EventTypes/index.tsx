import { useAuth } from "@/app/providers/AuthProvider";
import { ProtectedLayoutShell } from "@/components/layout/ProtectedLayoutShell";
import { EventTypesManager } from "./components/EventTypesManager";

export function EventTypesRoute() {
  const { adminUser } = useAuth();

  return (
    <ProtectedLayoutShell user={adminUser}>
      <EventTypesManager />
    </ProtectedLayoutShell>
  );
}
