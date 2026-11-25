"use client";

import { Calendar, Check, Copy, ShieldCheck, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { toast } from "@/components/ui/toast";
import type { AuthUser } from "@/types";
import { formatAccountDate } from "../constant";

interface AccountOverviewCardProps {
  user: AuthUser | null;
}

export function AccountOverviewCard({ user }: AccountOverviewCardProps) {
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = () => {
    if (!user?.id) return;
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    toast({
      message: "Account ID copied to clipboard",
      state: "success",
    });
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
      <CardHeader className="p-0 mb-6 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="h-6 w-6" />
          </div>
          <div>
            <SubHeading as="h2" size="lg" variant="foreground">
              {user?.name || "Developer"}
            </SubHeading>
            <SubPara size="xs">{user?.email || "No email"}</SubPara>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="h-3.5 w-3.5" />
          {user?.role || "Developer"}
        </span>
      </CardHeader>

      <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            Account ID
          </span>
          <div className="flex items-center gap-2">
            <code className="rounded-none bg-secondary2 px-2 py-0.5 font-mono text-xs text-foreground truncate max-w-56">
              {user?.id || "N/A"}
            </code>
            {user?.id && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleCopyId}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                title="Copy Account ID"
              >
                {copiedId ? (
                  <Check className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            Member Since
          </span>
          <div className="flex items-center gap-1.5 text-xs text-foreground">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{formatAccountDate(user?.created_at)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
