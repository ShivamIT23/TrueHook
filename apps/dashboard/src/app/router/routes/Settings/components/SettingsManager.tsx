"use client";

import { Loader2, Save, Settings2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import { toast } from "@/components/ui/toast";
import type { Application, AuthUser } from "@/types";
import { DEFAULT_SETTINGS } from "../constant";
import { WorkspaceSettingsCard } from "./WorkspaceSettingsCard";
import { DeliveryPolicyCard } from "./DeliveryPolicyCard";
import { AlertRulesCard } from "./AlertRulesCard";

export interface SettingsManagerProps {
  application: Application | null;
  user?: AuthUser | null;
}

export function SettingsManager({
  application,
  user: _user = null,
}: SettingsManagerProps) {
  const [timeoutSeconds, setTimeoutSeconds] = useState(
    DEFAULT_SETTINGS.timeoutSeconds
  );
  const [maxRetries, setMaxRetries] = useState(DEFAULT_SETTINGS.maxRetries);
  const [emailAlerts, setEmailAlerts] = useState(DEFAULT_SETTINGS.emailAlerts);
  const [weeklyDigest, setWeeklyDigest] = useState(
    DEFAULT_SETTINGS.weeklyDigest
  );
  const [consecutiveThreshold, setConsecutiveThreshold] = useState(
    DEFAULT_SETTINGS.consecutiveThreshold
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        message: "Settings saved successfully.",
        state: "success",
      });
    }, 600);
  };

  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Settings2 className="h-4 w-4" />
            <span>System Configuration</span>
          </div>
          <Heading as="h1" size="2xl" className="mt-1">
            Settings
          </Heading>
          <SubPara size="sm" className="mt-1">
            Configure application defaults, delivery retry policies, security
            protections, and alert rules.
          </SubPara>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-8">
          {/* Active Application Context & Theme */}
          <WorkspaceSettingsCard application={application} />

          {/* Delivery & Security Policies */}
          <DeliveryPolicyCard
            timeoutSeconds={timeoutSeconds}
            setTimeoutSeconds={setTimeoutSeconds}
            maxRetries={maxRetries}
            setMaxRetries={setMaxRetries}
          />

          {/* Alert Rules & Notifications */}
          <AlertRulesCard
            emailAlerts={emailAlerts}
            setEmailAlerts={setEmailAlerts}
            weeklyDigest={weeklyDigest}
            setWeeklyDigest={setWeeklyDigest}
            consecutiveThreshold={consecutiveThreshold}
            setConsecutiveThreshold={setConsecutiveThreshold}
          />

          {/* Save Bar */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="text-xs gap-1.5 transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Configuration</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
