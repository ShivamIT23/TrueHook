"use client";

import type { ElementType, ReactNode } from "react";
import { Layers } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import type { Application } from "@/types";

export interface PageHeaderProps {
  icon?: ElementType;
  category: string;
  title: string;
  description: string;
  application?: Application | null;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  icon: Icon,
  category,
  title,
  description,
  application,
  actions,
  className = "",
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${className}`}
    >
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          {Icon && <Icon className="h-4 w-4" />}
          <span>{category}</span>
        </div>
        <div className="mt-1 flex items-center gap-2.5">
          <Heading as="h1" size="2xl">
            {title}
          </Heading>
          {application && (
            <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              <Layers className="h-3 w-3" />
              {application.name}
            </span>
          )}
        </div>
        <SubPara size="sm" className="mt-1">
          {description}
        </SubPara>
      </div>

      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}
