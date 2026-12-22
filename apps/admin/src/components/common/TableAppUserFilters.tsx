import { Layers, User } from "lucide-react";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

export interface TableAppUserFiltersProps {
  selectedAppId: string;
  onAppChange: (appId: string) => void;
  selectedUserId: string;
  onUserChange: (userId: string) => void;
}

export function TableAppUserFilters({
  selectedAppId,
  onAppChange,
  selectedUserId,
  onUserChange,
}: TableAppUserFiltersProps) {
  const { applications, users } = useAdminApp();

  const hasActiveFilter = Boolean(selectedAppId || selectedUserId);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Layers className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <NativeSelect
          aria-label="Filter by application"
          value={selectedAppId}
          onChange={(e) => onAppChange(e.target.value)}
          className="w-44 [&>select]:h-8 [&>select]:pl-8 [&>select]:pr-7 [&>select]:text-xs"
        >
          <NativeSelectOption value="">All Applications</NativeSelectOption>
          {applications.map((app) => (
            <NativeSelectOption key={app.id} value={app.id}>
              {app.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div className="relative">
        <User className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <NativeSelect
          aria-label="Filter by user"
          value={selectedUserId}
          onChange={(e) => onUserChange(e.target.value)}
          className="w-48 [&>select]:h-8 [&>select]:pl-8 [&>select]:pr-7 [&>select]:text-xs"
        >
          <NativeSelectOption value="">All Users</NativeSelectOption>
          {users.map((user) => (
            <NativeSelectOption key={user.id} value={user.id}>
              {user.name ? `${user.name} (${user.email})` : user.email}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      {hasActiveFilter && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            onAppChange("");
            onUserChange("");
          }}
          className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          Clear
        </Button>
      )}
    </div>
  );
}
