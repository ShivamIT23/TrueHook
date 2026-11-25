"use client";

import { Layers } from "lucide-react";
import { Select, type SelectOption } from "@/components/ui/select";
import { SubHeading } from "@/components/ui/sub-heading";
import type { Application } from "@/types";

export interface AppOption extends SelectOption {
  name: string;
  description: string;
  application: Application;
}

interface ApplicationSelectDropdownProps {
  appOptions: AppOption[];
  selectedOption: AppOption | null;
  onSelectApp: (appId: string) => void;
}

export function ApplicationSelectDropdown({
  appOptions,
  selectedOption,
  onSelectApp,
}: ApplicationSelectDropdownProps) {
  return (
    <div className="my-4">
      <Select<AppOption>
        options={appOptions}
        value={selectedOption}
        size="sm"
        onChange={(opt) => {
          if (opt) onSelectApp(opt.value);
        }}
        placeholder="Select an Application"
        isSearchable={false}
        noOptionsMessage={() =>
          "No applications found. Create one to get started."
        }
        formatOptionLabel={(option, { context }) => {
          if (context === "value") {
            return (
              <div className="flex items-center gap-2.5 truncate">
                <Layers className="h-4 w-4 shrink-0 text-muted-foreground" />
                <SubHeading size="sm" weight="semibold">
                  {option.label}
                </SubHeading>
              </div>
            );
          }
          return (
            <div className="flex items-center gap-2.5 truncate py-0.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-none bg-foreground text-[10px] font-bold text-background select-none">
                {option.name[0]?.toUpperCase() || "A"}
              </div>
              <div className="flex flex-col truncate">
                <span className="truncate font-semibold text-foreground text-xs leading-tight">
                  {option.label}
                </span>
                {option.description && (
                  <span className="truncate text-[11px] text-muted-foreground leading-tight mt-0.5">
                    {option.description}
                  </span>
                )}
              </div>
            </div>
          );
        }}
        styles={{
          control: (base, state) => ({
            ...base,
            minHeight: "44px",
            height: "44px",
            backgroundColor: "var(--card)",
            borderColor: state.isFocused ? "var(--ring)" : "var(--border)",
            borderRadius: 0,
            boxShadow: state.isFocused ? "0 0 0 1px var(--ring)" : "none",
            cursor: "pointer",
            paddingLeft: "4px",
          }),
        }}
      />
    </div>
  );
}
