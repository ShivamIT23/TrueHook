"use client";

import { HelpCircle } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import { HelpResourceCards } from "./HelpResourceCards";
import { HelpFaqSection } from "./HelpFaqSection";
import { HelpContactForm } from "./HelpContactForm";

export function HelpSupportManager() {
  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 pb-32">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <HelpCircle className="h-4 w-4" />
              <span>Developer Resources</span>
            </div>
            <Heading as="h1" size="2xl" className="mt-1">
              Help & Support
            </Heading>
            <SubPara size="sm" className="mt-1">
              Integration guides, architecture references, frequently asked
              questions, and direct engineering support.
            </SubPara>
          </div>

          {/* Operational Status Pill */}
          <div className="flex items-center gap-2 rounded-full border border-border bg-canvas px-3.5 py-1.5 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="text-xs font-semibold text-foreground">
              All Systems Operational
            </span>
          </div>
        </div>

        {/* Quick Resource Cards */}
        <HelpResourceCards />

        {/* 2-Column Section: FAQs + Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <HelpFaqSection />
          </div>
          <div className="lg:col-span-5">
            <HelpContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
