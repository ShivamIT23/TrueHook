"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { SECURITY_REQUIREMENTS } from "../constant";

export function AccountSecurityCard() {
  return (
    <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
      <CardHeader className="p-0 mb-4">
        <SubHeading
          as="h2"
          size="sm"
          variant="foreground"
          className="flex items-center gap-2"
        >
          <KeyRound className="h-4 w-4 text-primary" />
          Security Credentials & Sessions
        </SubHeading>
        <SubPara size="xs" className="mt-0.5">
          Account credentials, password policy, and active session boundaries.
        </SubPara>
      </CardHeader>

      <div className="space-y-4 pt-1">
        <div className="rounded-none border border-border bg-secondary2/40 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground mb-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Password Policy</span>
          </div>
          <ul className="space-y-1.5 pl-6 list-disc text-xs text-muted-foreground">
            {SECURITY_REQUIREMENTS.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
