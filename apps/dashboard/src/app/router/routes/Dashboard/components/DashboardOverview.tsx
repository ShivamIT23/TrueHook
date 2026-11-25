"use client";

import { useEndpointsQuery } from "@/app/router/routes/Endpoints/hooks/useEndpoints";
import { useEventsQuery } from "@/app/router/routes/Events/hooks/useEvents";
import type { Application, AuthUser } from "@/types";
import { DashboardWelcome } from "./DashboardWelcome";
import { DashboardMetrics } from "./DashboardMetrics";
import { DashboardQuickStart } from "./DashboardQuickStart";

export interface DashboardOverviewProps {
  user?: AuthUser | null;
  application?: Application | null;
}

export function DashboardOverview({
  user: _user,
  application,
}: DashboardOverviewProps) {
  const applicationId = application?.id || "";
  const { data: endpoints = [] } = useEndpointsQuery(applicationId);
  const { data: eventsData } = useEventsQuery(applicationId);
  const totalEvents = eventsData?.total ?? 0;
  const activeEndpoints = endpoints.filter((e) => e.enabled).length;

  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
        <DashboardWelcome application={application} />
        <DashboardMetrics
          activeEndpoints={activeEndpoints}
          totalEvents={totalEvents}
        />
        <DashboardQuickStart />
      </div>
    </div>
  );
}
