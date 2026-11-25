"use client";

import { MessageSquare, Send } from "lucide-react";
import { useState } from "react";
import { Button2 } from "@/components/ui/button2";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { TICKET_CATEGORIES } from "../constant";

export function HelpContactForm() {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("integration");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast({
        message: "Please fill out both the subject and message fields.",
        state: "error",
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const ticketRef = `THK-${Math.floor(100000 + Math.random() * 900000)}`;
      toast({
        message: `Support ticket submitted! Reference: ${ticketRef}`,
        state: "success",
      });
      setSubject("");
      setMessage("");
    }, 700);
  };

  const selectedCategoryOption =
    TICKET_CATEGORIES.find((opt) => opt.value === category) ||
    TICKET_CATEGORIES[0];

  return (
    <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
      <CardHeader className="p-0 mb-6">
        <SubHeading
          as="h2"
          size="lg"
          variant="foreground"
          className="flex items-center gap-2"
        >
          <MessageSquare className="h-4 w-4 text-primary" />
          Direct Engineering Support
        </SubHeading>
        <SubPara size="xs" className="mt-1">
          Open an urgent ticket with our webhook reliability engineers.
        </SubPara>
      </CardHeader>

      <form onSubmit={handleSubmitTicket} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="category" className="text-xs font-medium">
            Category
          </Label>
          <Select
            id="category"
            options={TICKET_CATEGORIES}
            value={selectedCategoryOption}
            onChange={(opt) => setCategory(opt?.value || "integration")}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subject" className="text-xs font-medium">
            Subject
          </Label>
          <Input
            id="subject"
            placeholder="e.g. Signature mismatch in Ruby SDK"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="message" className="text-xs font-medium">
            Issue Description
          </Label>
          <Textarea
            id="message"
            rows={4}
            placeholder="Include endpoint URL, attempt ID, or error status code..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="text-xs"
          />
        </div>

        <Button2
          type="submit"
          disabled={isSubmitting}
          className="w-full h-9 bg-primary text-primary-foreground hover:bg-foreground hover:text-background text-xs font-medium gap-1.5 cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{isSubmitting ? "Submitting..." : "Send Support Ticket"}</span>
        </Button2>
      </form>
    </Card>
  );
}
