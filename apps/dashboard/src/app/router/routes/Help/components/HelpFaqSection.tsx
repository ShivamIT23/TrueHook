"use client";

import { ChevronDown, LifeBuoy } from "lucide-react";
import { useState } from "react";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { FAQ_ITEMS } from "../constant";

export function HelpFaqSection() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <SubHeading
          as="h2"
          size="lg"
          variant="foreground"
          className="flex items-center gap-2"
        >
          <LifeBuoy className="h-4 w-4 text-primary" />
          Frequently Asked Questions
        </SubHeading>
        <SubPara size="xs" className="mt-0.5">
          Common questions about TrueHook delivery reliability and security.
        </SubPara>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = expandedIndex === index;
          return (
            <div
              key={item.question}
              className="rounded-none border border-border bg-canvas shadow-xs overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleFAQ(index)}
                className="flex w-full items-center justify-between p-4 text-left font-medium text-xs text-foreground hover:bg-secondary2 transition-colors cursor-pointer"
              >
                <span className="pr-4">{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-muted-foreground leading-relaxed border-t border-border/50 animate-in fade-in duration-200">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
