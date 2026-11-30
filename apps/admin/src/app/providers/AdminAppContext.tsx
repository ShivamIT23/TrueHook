import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  getAdminApplicationsAction,
  getAdminUsersAction,
} from "@/actions/admin";
import type { AdminApplication, TenantUser } from "@/lib/types";

interface AdminAppContextType {
  applications: AdminApplication[];
  users: TenantUser[];
  isLoading: boolean;
  refreshApplications: () => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AdminAppContext = createContext<AdminAppContextType | undefined>(
  undefined,
);

export function AdminAppProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshApplications = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminApplicationsAction();
      if (res.applications) {
        setApplications(res.applications);
      }
    } catch (_err) {
      // Ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshUsers = useCallback(async () => {
    try {
      const res = await getAdminUsersAction();
      if (res.users) {
        setUsers(res.users);
      }
    } catch (_err) {
      // Ignore
    }
  }, []);

  useEffect(() => {
    void refreshApplications();
    void refreshUsers();
  }, [refreshApplications, refreshUsers]);

  return (
    <AdminAppContext.Provider
      value={{
        applications,
        users,
        isLoading,
        refreshApplications,
        refreshUsers,
      }}
    >
      {children}
    </AdminAppContext.Provider>
  );
}

export function useAdminApp() {
  const context = useContext(AdminAppContext);
  if (!context) {
    throw new Error("useAdminApp must be used within an AdminAppProvider");
  }
  return context;
}
