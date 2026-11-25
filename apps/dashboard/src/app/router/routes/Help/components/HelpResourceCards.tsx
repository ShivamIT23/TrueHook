"use client";

import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { RESOURCE_CARDS } from "../constant";

export function HelpResourceCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-10">
      {RESOURCE_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <Card
            key={card.title}
            className="rounded-lg border border-border bg-canvas p-5 shadow-xs hover:border-border/80 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-none bg-secondary2 border border-border text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <SubHeading
                as="h2"
                size="sm"
                variant="foreground"
                className="mt-3"
              >
                {card.title}
              </SubHeading>
              <SubPara size="xs" className="mt-1 leading-relaxed">
                {card.description}
              </SubPara>
            </div>
            <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-1 text-xs font-medium text-primary">
              <span>{card.actionText}</span>
              <ArrowRight className="h-3 w-3" />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
