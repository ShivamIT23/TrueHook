"use client";

import { User } from "lucide-react";
import { useEffect, useState } from "react";
import { updateUserAction } from "@/actions/user";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import { toast } from "@/components/ui/toast";
import type { AuthActionState, AuthUser } from "@/types";
import { AccountOverviewCard } from "./AccountOverviewCard";
import { AccountProfileForm } from "./AccountProfileForm";
import { AccountSecurityCard } from "./AccountSecurityCard";

export interface MyAccountManagerProps {
  user: AuthUser | null;
}

const initialUpdateState: AuthActionState = {
  success: false,
};

export function MyAccountManager({ user }: MyAccountManagerProps) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(user);
  const [isPending, setIsPending] = useState(false);
  const [state, setState] = useState<AuthActionState>(initialUpdateState);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateUserAction(state, formData);
    setState(res);
    setIsPending(false);
  };

  useEffect(() => {
    if (state.success) {
      toast({
        message: state.message || "Profile updated successfully.",
        state: "success",
      });
      if (state.user) {
        setCurrentUser(state.user);
      }
    } else if (state.message && !state.success) {
      toast({
        message: state.message,
        state: "error",
      });
    }
  }, [state]);

  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <User className="h-4 w-4" />
            <span>User Management</span>
          </div>
          <Heading as="h1" size="2xl" className="mt-1">
            My Account
          </Heading>
          <SubPara size="sm" className="mt-1">
            Manage your personal profile, credentials, and authentication
            settings.
          </SubPara>
        </div>

        <div className="space-y-6">
          <AccountOverviewCard user={currentUser} />
          <AccountProfileForm
            user={currentUser}
            isPending={isPending}
            onSubmit={handleSubmit}
          />
          <AccountSecurityCard />
        </div>
      </div>
    </div>
  );
}
