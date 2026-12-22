"use client";

import { useEndpointsQuery } from "@/app/router/routes/Endpoints/hooks/useEndpoints";
import { useEventsQuery } from "@/app/router/routes/Events/hooks/useEvents";
import { useDeliveriesQuery } from "@/app/router/routes/Deliveries/hooks/useDeliveries";
import type { Application, AuthUser } from "@/types";
import { DashboardWelcome } from "./DashboardWelcome";
import { DashboardMetrics } from "./DashboardMetrics";
import { DashboardCharts } from "./DashboardCharts";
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
  const { data: deliveriesData } = useDeliveriesQuery(applicationId);

  const totalEvents = eventsData?.total ?? 0;
  const activeEndpoints = endpoints.filter((e) => e.enabled).length;
  const deliveries = deliveriesData?.deliveries ?? [];
  const totalDeliveries = deliveriesData?.total ?? 0;

  // Calculate live success rate if real deliveries exist
  const deliverySuccessRate =
    deliveries.length > 0
      ? `${(
          (deliveries.filter((d) => d.status === "success").length /
            deliveries.length) *
          100
        ).toFixed(1)}%`
      : undefined;

  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
        <DashboardWelcome application={application} />
        <DashboardMetrics
          activeEndpoints={activeEndpoints}
          totalEvents={totalEvents}
          deliverySuccessRate={deliverySuccessRate}
        />
        <DashboardCharts
          deliveries={deliveries}
          totalEvents={totalEvents}
          totalDeliveries={totalDeliveries}
        />
        <DashboardQuickStart />
      </div>
    </div>
  );
}
