import { useAuth } from "@/app/providers/AuthProvider";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { ApplicationsManager } from "./components/ApplicationsManager";

export function ApplicationsRoute() {
  const { adminUser } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminHeader user={adminUser} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ApplicationsManager />
      </main>
    </div>
  );
}
