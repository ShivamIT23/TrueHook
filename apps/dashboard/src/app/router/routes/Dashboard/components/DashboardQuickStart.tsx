"use client";

import { Activity, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { toast } from "@/components/ui/toast";
import { DASHBOARD_CONSTANTS } from "../constant";

export function DashboardQuickStart() {
  const handleDocsClick = () => {
    toast({
      message: "API Documentation is available in public docs.",
      state: "info",
    });
  };

  return (
    <Card className="mt-8 border border-border bg-secondary2/50 p-6 shadow-xs hover:bg-secondary2/30 transition-all duration-300">
      <CardHeader className="p-0">
        <div className="flex items-center gap-2 text-[0.67rem] font-semibold uppercase tracking-wider text-muted-foreground">
          <Activity className="h-4 w-4" />
          <span>{DASHBOARD_CONSTANTS.quickStart.badge}</span>
        </div>
        <SubHeading as="h2" size="lg" variant="foreground" className="mt-2">
          {DASHBOARD_CONSTANTS.quickStart.title}
        </SubHeading>
        <SubPara size="xs" className="mt-1 max-w-2xl">
          {DASHBOARD_CONSTANTS.quickStart.description}
        </SubPara>
      </CardHeader>
      <CardContent className="mt-6 p-0 flex flex-wrap gap-3">
        <Link to="/events">
          <Button variant="default" className="h-8 px-3 text-xs">
            <span>Register Events</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
        <Button
          onClick={handleDocsClick}
          variant="outline"
          className="h-8 px-3 text-xs"
        >
          <span>View API Documentation</span>
        </Button>
      </CardContent>
    </Card>
  );
}
