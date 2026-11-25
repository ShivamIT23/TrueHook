"use client";

import { Check, Copy, Layers, Palette } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/components/ui/toast";
import type { Application } from "@/types";

interface WorkspaceSettingsCardProps {
  application: Application | null;
}

export function WorkspaceSettingsCard({
  application,
}: WorkspaceSettingsCardProps) {
  const [copiedAppId, setCopiedAppId] = useState(false);

  const handleCopyAppId = () => {
    if (!application?.id) return;
    navigator.clipboard.writeText(application.id);
    setCopiedAppId(true);
    toast({
      message: "Application ID copied to clipboard",
      state: "success",
    });
    setTimeout(() => setCopiedAppId(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Active Application Context */}
      <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
        <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
          <div>
            <SubHeading
              as="h2"
              size="sm"
              variant="foreground"
              className="flex items-center gap-2"
            >
              <Layers className="h-4 w-4 text-primary" />
              Active Application
            </SubHeading>
            <SubPara size="xs" className="mt-0.5">
              Settings are scoped to your currently active application
              workspace.
            </SubPara>
          </div>
          {application && (
            <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {application.name}
            </span>
          )}
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <span className="text-xs font-medium text-foreground">
              Application Name
            </span>
            <SubPara size="xs" weight="medium">
              {application?.name || "No active application"}
            </SubPara>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-medium text-foreground">
              Application ID
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-foreground truncate max-w-48">
                {application?.id || "N/A"}
              </span>
              {application?.id && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopyAppId}
                  className="h-5 w-5 p-0 text-muted-foreground"
                  title="Copy Application ID"
                >
                  {copiedAppId ? (
                    <Check className="h-3.5 w-3.5 text-primary" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Appearance & Theme Mode */}
      <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
        <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
          <div>
            <SubHeading
              as="h2"
              size="sm"
              variant="foreground"
              className="flex items-center gap-2"
            >
              <Palette className="h-4 w-4 text-primary" />
              Appearance & Theme
            </SubHeading>
            <SubPara size="xs" className="mt-0.5">
              Customize the interface theme mode across your TrueHook workspace.
            </SubPara>
          </div>
        </CardHeader>

        <div className="flex items-center justify-between rounded-none border border-border bg-secondary2/50 p-4">
          <div>
            <span className="text-xs font-semibold text-foreground block">
              Interface Theme
            </span>
            <SubPara size="xs" className="text-[11px] mt-0.5">
              Toggle between clean Cream mode (light) and Obsidian mode (dark).
            </SubPara>
          </div>
          <ThemeToggle showLabel />
        </div>
      </Card>
    </div>
  );
}
