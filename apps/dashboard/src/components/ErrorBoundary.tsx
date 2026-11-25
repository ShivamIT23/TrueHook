import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Dashboard uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F3EEE3] text-[#010412] p-8 flex flex-col items-center justify-center">
          <div className="max-w-xl w-full bg-[#010412] text-[#F3EEE3] rounded-none p-6 shadow-xl border border-[#F3EEE3]/15">
            <Heading as="h1" size="xl" variant="primary" className="mb-2">
              Dashboard Runtime Error
            </Heading>
            <SubPara size="sm" className="text-[#F3EEE3]/80 mb-4">
              {this.state.error?.message || "An unexpected error occurred."}
            </SubPara>
            <pre className="text-xs bg-[#010412]/80 border border-[#F3EEE3]/10 p-3 rounded-none overflow-auto max-h-60 text-[#F3EEE3]/60 mb-4 font-mono">
              {this.state.error?.stack}
            </pre>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="default"
                onClick={() => window.location.reload()}
              >
                Reload
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  localStorage.clear();
                  window.location.href = "/signin";
                }}
              >
                Reset Session & Sign In
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
