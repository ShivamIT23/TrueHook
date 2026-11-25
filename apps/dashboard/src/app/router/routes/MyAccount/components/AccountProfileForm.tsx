"use client";

import { Loader2, Mail, Save, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthUser } from "@/types";

interface AccountProfileFormProps {
  user: AuthUser | null;
  isPending: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function AccountProfileForm({
  user,
  isPending,
  onSubmit,
}: AccountProfileFormProps) {
  return (
    <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
      <CardHeader className="p-0 mb-6">
        <SubHeading
          as="h2"
          size="sm"
          variant="foreground"
          className="flex items-center gap-2"
        >
          <User className="h-4 w-4 text-primary" />
          Profile Details
        </SubHeading>
        <SubPara size="xs" className="mt-0.5">
          Update your personal information and contact email address.
        </SubPara>
      </CardHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="profile-name"
              className="text-xs font-medium text-foreground"
            >
              Full Name
            </Label>
            <Input
              id="profile-name"
              name="name"
              defaultValue={user?.name || ""}
              placeholder="Jane Developer"
              className="h-9 text-xs bg-canvas border-border text-foreground focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="profile-email"
              className="text-xs font-medium text-foreground"
            >
              Email Address
            </Label>
            <div className="relative">
              <Input
                id="profile-email"
                name="email"
                type="email"
                defaultValue={user?.email || ""}
                placeholder="developer@company.com"
                className="h-9 text-xs pl-8 bg-canvas border-border text-foreground focus-visible:ring-ring"
              />
              <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-border">
          <Button
            type="submit"
            disabled={isPending}
            className="text-xs gap-1.5 transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
