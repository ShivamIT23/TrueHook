"use client";

import { Layers, LayoutDashboard, Webhook } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import type { Application } from "@/types";

interface DashboardWelcomeProps {
  application?: Application | null;
}

export function DashboardWelcome({ application }: DashboardWelcomeProps) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          <LayoutDashboard className="h-4 w-4" />
          <span>System Overview</span>
        </div>
        <div className="mt-1 flex items-center gap-2.5">
          <Heading as="h1" size="2xl">
            Dashboard Overview
          </Heading>
          {application && (
            <span className="flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[0.67rem] font-semibold text-primary">
              <Layers className="h-3 w-3" />
              {application.name}
            </span>
          )}
        </div>
        <SubPara size="sm" className="mt-1">
          {application?.description ||
            "Monitor webhook delivery pipelines, inspect attempts, and configure endpoints."}
        </SubPara>
      </div>
      <div className="flex items-center gap-2">
        <Link to="/endpoints">
          <Button variant="default" className="h-9 px-4 text-xs">
            <Webhook className="h-3.5 w-3.5" />
            <span>Add Endpoint</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
