"use client";

import { ExternalLink, Layers, Loader2, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useApplication } from "@/app/providers/ApplicationContext";
import { selectApplicationAction } from "@/actions/applications";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import type { Application } from "@/types";
import { CreateApplicationModal } from "./CreateApplicationModal";
import { EditApplicationModal } from "./EditApplicationModal";
import { DeleteApplicationDialog } from "./DeleteApplicationDialog";
import {
  ApplicationSelectDropdown,
  type AppOption,
} from "./ApplicationSelectDropdown";
import { ApplicationDetailsCard } from "./ApplicationDetailsCard";

interface ApplicationSelectorProps {
  initialApplications?: Application[];
}

export function ApplicationSelector({
  initialApplications,
}: ApplicationSelectorProps) {
  const {
    applications: contextApps,
    selectedApp: contextSelectedApp,
    setSelectedApp,
    refreshApplications,
  } = useApplication();

  const [applications, setApplications] = useState<Application[]>(
    initialApplications && initialApplications.length > 0
      ? initialApplications
      : contextApps
  );

  const [selectedAppId, setSelectedAppId] = useState<string | null>(() => {
    if (contextSelectedApp?.id) return contextSelectedApp.id;
    if (initialApplications && initialApplications.length > 0)
      return initialApplications[0].id;
    if (contextApps.length > 0) return contextApps[0].id;
    return null;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (contextApps.length > 0) {
      setApplications(contextApps);
      if (!selectedAppId) {
        setSelectedAppId(contextApps[0].id);
      }
    }
  }, [contextApps, selectedAppId]);

  const selectedApp =
    applications.find((app) => app.id === selectedAppId) || null;

  const appOptions: AppOption[] = applications.map((app) => ({
    value: app.id,
    label: app.name,
    name: app.name,
    description: app.description || "",
    application: app,
  }));

  const selectedOption =
    appOptions.find((opt) => opt.value === selectedAppId) || null;

  const handleAppCreated = (newApp: Application) => {
    const updated = [newApp, ...applications];
    setApplications(updated);
    setSelectedAppId(newApp.id);
    setSelectedApp(newApp);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("truehook_selected_app", JSON.stringify(newApp));
        localStorage.setItem("truehook_selected_app_id", newApp.id);
      } catch {
        // LocalStorage access not available
      }
    }
    refreshApplications();
  };

  const handleAppDeleted = (deletedId: string) => {
    const updated = applications.filter((app) => app.id !== deletedId);
    setApplications(updated);

    if (selectedAppId === deletedId) {
      const nextApp = updated[0] || null;
      setSelectedAppId(nextApp ? nextApp.id : null);
      if (nextApp && typeof window !== "undefined") {
        try {
          localStorage.setItem("truehook_selected_app", JSON.stringify(nextApp));
          localStorage.setItem("truehook_selected_app_id", nextApp.id);
        } catch {
          // LocalStorage access not available
        }
      }
    }
    refreshApplications();
  };

  const handleAppUpdated = (updatedApp: Application) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === updatedApp.id ? updatedApp : app))
    );
    if (selectedAppId === updatedApp.id) {
      setSelectedApp(updatedApp);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("truehook_selected_app", JSON.stringify(updatedApp));
        } catch {
          // LocalStorage access not available
        }
      }
    }
    refreshApplications();
  };

  const handleEnterApplication = async () => {
    if (!selectedApp || isEntering) return;
    setIsEntering(true);

    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "truehook_selected_app",
          JSON.stringify(selectedApp)
        );
        localStorage.setItem("truehook_selected_app_id", selectedApp.id);
      }

      setSelectedApp(selectedApp);
      await selectApplicationAction(selectedApp);
      navigate("/dashboard");
    } catch (err) {
      console.error("Failed to enter application:", err);
      setIsEntering(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center justify-center py-12 px-4 h-full">
      <Card className="w-full max-w-2xl border border-border bg-canvas p-6 shadow-xs">
        {/* Header Row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Layers className="h-4 w-4" />
              <span>Workspace Context</span>
            </div>
            <Heading weight="semibold" as="h1" size="2xl" className="mt-1">
              Select an Application
            </Heading>
            <SubPara size="sm" className="mt-1">
              Choose an application to continue, or create a new one.
            </SubPara>
          </div>

          <Button
            type="button"
            variant="default"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center group gap-1.5 self-start font-medium text-[0.84rem] px-3.5 h-10 shadow-xs cursor-pointer bg-foreground text-background hover:bg-foreground hover:text-background"
          >
            <Plus className="h-6 w-6 stroke-3 opacity-65 group-hover:opacity-90" />
            <span>Create Application</span>
          </Button>
        </div>

        {/* Dropdown Selector */}
        <ApplicationSelectDropdown
          appOptions={appOptions}
          selectedOption={selectedOption}
          onSelectApp={setSelectedAppId}
        />

        {/* Selected Application Card */}
        {selectedApp && (
          <ApplicationDetailsCard
            application={selectedApp}
            onEdit={() => setIsEditModalOpen(true)}
            onDelete={() => setIsDeleteDialogOpen(true)}
          />
        )}

        {/* Enter Application Action */}
        <div className="mt-6 flex items-center justify-end">
          <Button
            type="button"
            onClick={handleEnterApplication}
            disabled={!selectedApp || isEntering}
            className="h-10 text-xs px-5 gap-2 cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
          >
            {isEntering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading Workspace...</span>
              </>
            ) : (
              <>
                <span>Enter Workspace</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Create Modal Dialog */}
      {isModalOpen && (
        <CreateApplicationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleAppCreated}
        />
      )}

      {/* Edit Modal Dialog */}
      {isEditModalOpen && selectedApp && (
        <EditApplicationModal
          isOpen={isEditModalOpen}
          application={selectedApp}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={handleAppUpdated}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && selectedApp && (
        <DeleteApplicationDialog
          isOpen={isDeleteDialogOpen}
          application={selectedApp}
          onClose={() => setIsDeleteDialogOpen(false)}
          onSuccess={handleAppDeleted}
        />
      )}
    </div>
  );
}
