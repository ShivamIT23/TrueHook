import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { apiGetApplications } from "@/lib/api";
import { getSelectedAppSession, setSelectedAppSession } from "@/lib/session";
import type { Application } from "@/types";

interface ApplicationContextType {
  applications: Application[];
  selectedApp: Application | null;
  setSelectedApp: (app: Application | null) => void;
  isLoading: boolean;
  refreshApplications: () => Promise<void>;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(
  undefined,
);

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApp, setSelectedAppInternal] = useState<Application | null>(
    () => getSelectedAppSession(),
  );
  const [isLoading, setIsLoading] = useState(false);

  const refreshApplications = async () => {
    if (!user) {
      setApplications([]);
      setSelectedAppInternal(null);
      setIsLoading(false);
      return;
    }

    try {
      const apps = await apiGetApplications();
      setApplications(apps);

      const saved = getSelectedAppSession();
      if (saved && apps.some((a) => a.id === saved.id)) {
        setSelectedAppInternal(saved);
      } else if (apps.length > 0) {
        setSelectedAppInternal(apps[0]);
        setSelectedAppSession(apps[0]);
      } else if (saved) {
        // Keep saved app if server list failed or temporarily empty
        setSelectedAppInternal(saved);
      } else {
        setSelectedAppInternal(null);
      }
    } catch {
      const saved = getSelectedAppSession();
      if (saved) {
        setSelectedAppInternal(saved);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshApplications();
    } else {
      setApplications([]);
      setSelectedAppInternal(null);
      setIsLoading(false);
    }
  }, [user]);

  const handleSetSelectedApp = (app: Application | null) => {
    setSelectedAppInternal(app);
    if (app) {
      setSelectedAppSession(app);
    }
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        selectedApp,
        setSelectedApp: handleSetSelectedApp,
        isLoading,
        refreshApplications,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplication must be used within an ApplicationProvider");
  }
  return context;
}
