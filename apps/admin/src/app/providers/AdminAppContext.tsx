import React, { createContext, useContext, useEffect, useState } from "react";
import { getAdminApplicationsAction } from "@/actions/admin";
import type { AdminApplication } from "@/lib/types";

interface AdminAppContextType {
  applications: AdminApplication[];
  selectedAppId: string | null;
  setSelectedAppId: (id: string | null) => void;
  selectedApplication: AdminApplication | null;
  isLoading: boolean;
  refreshApplications: () => Promise<void>;
}

const AdminAppContext = createContext<AdminAppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "truehook_admin_selected_app";

export function AdminAppProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [selectedAppId, setSelectedAppIdState] = useState<string | null>(() => {
    return localStorage.getItem(LOCAL_STORAGE_KEY) || null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const setSelectedAppId = (id: string | null) => {
    setSelectedAppIdState(id);
    if (id) {
      localStorage.setItem(LOCAL_STORAGE_KEY, id);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  const refreshApplications = async () => {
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
  };

  useEffect(() => {
    refreshApplications();
  }, []);

  const selectedApplication =
    applications.find((app) => app.id === selectedAppId) || null;

  return (
    <AdminAppContext.Provider
      value={{
        applications,
        selectedAppId,
        setSelectedAppId,
        selectedApplication,
        isLoading,
        refreshApplications,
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
