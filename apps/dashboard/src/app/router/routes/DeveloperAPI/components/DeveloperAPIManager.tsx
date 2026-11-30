"use client";

import {
  BookOpen,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
  Terminal,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { DeleteConfirmDialog } from "@/app/router/shared/Dialogs/DeleteConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { toast } from "@/components/ui/toast";
import type { APIKeyRecord, Application } from "@/types";
import { useApiKeys } from "../hooks/useApiKeys";

const DOCS_URL = import.meta.env.VITE_DOCS_URL || "http://localhost:3003";

function maskApiKey(key: string): string {
  if (!key) return "";
  if (key.length <= 12) return "••••••••••••";
  const prefix = key.slice(0, 10);
  const suffix = key.slice(-4);
  return `${prefix}••••••••••••••••${suffix}`;
}

function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface DeveloperAPIManagerProps {
  application: Application | null;
}

export function DeveloperAPIManager({ application }: DeveloperAPIManagerProps) {
  const {
    apiKeys,
    isLoading,
    isError,
    error,
    refetch,
    createKey,
    isCreating,
    regenerateKey,
    isRegenerating,
    deleteKey,
    isDeleting,
  } = useApiKeys();

  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [keyToDelete, setKeyToDelete] = useState<APIKeyRecord | null>(null);
  const [snippetTab, setSnippetTab] = useState<"curl" | "node" | "go">("curl");

  const handleGenerateKey = async () => {
    const created = await createKey();
    if (created?.id) {
      setRevealedIds((prev) => ({ ...prev, [created.id]: true }));
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      toast({ message: "API key copied to clipboard.", state: "success" });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({ message: "Failed to copy API key.", state: "error" });
    }
  };

  const handleRegenerate = async (id: string) => {
    setRegeneratingId(id);
    try {
      await regenerateKey(id);
      setRevealedIds((prev) => ({ ...prev, [id]: true }));
    } finally {
      setRegeneratingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!keyToDelete) return;
    await deleteKey(keyToDelete.id);
    setKeyToDelete(null);
  };

  const appId = application?.id || "<APPLICATION_ID>";
  const sampleKey = apiKeys[0]?.api_key || "th_live_your_api_key_here";

  const snippets: Record<"curl" | "node" | "go", string> = {
    curl: `curl -X POST "https://api.truehook.dev/api/v1/application/${appId}/events" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${sampleKey}" \\
  -H "Idempotency-Key: evt_order_98765" \\
  -d '{
    "event_type_name": "order.created",
    "payload": {
      "order_id": "ord_98765",
      "amount": 4900,
      "currency": "usd"
    }
  }'`,
    node: `const res = await fetch(
  "https://api.truehook.dev/api/v1/application/${appId}/events",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": process.env.TRUEHOOK_API_KEY!,
      "Idempotency-Key": "evt_order_98765",
    },
    body: JSON.stringify({
      event_type_name: "order.created",
      payload: { order_id: "ord_98765", amount: 4900, currency: "usd" },
    }),
  },
);
const data = await res.json();`,
    go: `req, _ := http.NewRequestWithContext(ctx, http.MethodPost,
  "https://api.truehook.dev/api/v1/application/${appId}/events",
  bytes.NewReader(payloadBytes),
)
req.Header.Set("Content-Type", "application/json")
req.Header.Set("X-API-Key", os.Getenv("TRUEHOOK_API_KEY"))
req.Header.Set("Idempotency-Key", "evt_order_98765")

resp, err := http.DefaultClient.Do(req)`,
  };

  return (
    <div className="relative isolate min-h-[calc(100vh-5rem)] overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 pb-24 space-y-8">
        <PageHeader
          icon={KeyRound}
          category="Developer Access"
          title="Developer API"
          description="Generate and manage API keys for server-to-server event publishing and webhook automation."
          application={application}
          actions={
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-none border border-border bg-card px-4 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-foreground hover:text-background transition-all duration-150 hover:scale-105 active:scale-[0.98]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              API Docs
            </a>
          }
        />

        {/* Generate New API Key Card */}
        <section className="rounded-none border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <SubHeading as="h2" size="lg">
              Generate API Key
            </SubHeading>
            <SubPara size="xs">
              Generate a cryptographically secure{" "}
              <code className="font-mono text-primary">th_live_...</code> key for server-to-server authentication.
            </SubPara>
          </div>

          <Button
            type="button"
            onClick={handleGenerateKey}
            disabled={isCreating}
            className="h-9 px-5 rounded-none shrink-0"
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Generate API Key
              </>
            )}
          </Button>
        </section>

        {/* Active API Keys List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <SubHeading as="h2" size="lg">
                Your API Keys
              </SubHeading>
              <SubPara size="xs">
                Keys grant access to publish events on behalf of your applications. Keep them secret.
              </SubPara>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {apiKeys.length} {apiKeys.length === 1 ? "key" : "keys"}
            </span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center rounded-none border border-border bg-card py-12">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">
                Loading API keys...
              </span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-none border border-destructive/40 bg-card py-10 px-6 text-center">
              <ShieldAlert className="h-6 w-6 text-destructive" />
              <SubPara size="sm">
                {error instanceof Error ? error.message : "Failed to load API keys."}
              </SubPara>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="rounded-none"
              >
                Retry
              </Button>
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-none border border-dashed border-border bg-card py-12 px-6 text-center">
              <KeyRound className="h-7 w-7 text-muted-foreground" />
              <SubHeading as="h3" size="md">
                No API keys yet
              </SubHeading>
              <SubPara size="xs" className="max-w-md">
                Generate your first API key above to start publishing webhook events programmatically.
              </SubPara>
            </div>
          ) : (
            <div className="space-y-3">
              {apiKeys.map((item) => {
                const isRevealed = Boolean(revealedIds[item.id]);
                const isCopied = copiedId === item.id;
                const isRegenLoading = isRegenerating && regeneratingId === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-none border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="rounded-none border border-border bg-background px-2.5 py-1 font-mono text-xs text-foreground break-all">
                          {isRevealed ? item.api_key : maskApiKey(item.api_key)}
                        </code>
                        <span className="rounded-none border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {item.api_credits_used.toLocaleString()} credits used
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground">
                        <span>ID: {item.id.slice(0, 8)}...</span>
                        <span>Created: {formatDate(item.created_at)}</span>
                        <span>Updated: {formatDate(item.updated_at)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => toggleReveal(item.id)}
                        className="h-8 rounded-none px-2.5 text-xs"
                        title={isRevealed ? "Hide key" : "Reveal key"}
                      >
                        {isRevealed ? (
                          <EyeOff className="h-3.5 w-3.5 mr-1.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 mr-1.5" />
                        )}
                        {isRevealed ? "Hide" : "Reveal"}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(item.id, item.api_key)}
                        className="h-8 rounded-none px-2.5 text-xs"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 mr-1.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 mr-1.5" />
                        )}
                        {isCopied ? "Copied" : "Copy"}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isRegenLoading}
                        onClick={() => handleRegenerate(item.id)}
                        className="h-8 rounded-none px-2.5 text-xs"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 mr-1.5 ${
                            isRegenLoading ? "animate-spin" : ""
                          }`}
                        />
                        Regenerate
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setKeyToDelete(item)}
                        className="h-8 rounded-none border-destructive/40 px-2.5 text-xs text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                        Revoke
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quickstart Integration Snippets */}
        <section className="rounded-none border border-border bg-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              <SubHeading as="h2" size="lg">
                Quickstart: Publish an Event
              </SubHeading>
            </div>
            <div className="flex items-center gap-1 border border-border p-0.5 bg-background">
              {(["curl", "node", "go"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSnippetTab(tab)}
                  className={`px-3 py-1 text-xs font-mono uppercase transition-all duration-150 cursor-pointer ${
                    snippetTab === tab
                      ? "bg-foreground text-background font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <SubPara size="xs">
            Pass your API key via the <code className="font-mono text-primary">X-API-Key</code> header or{" "}
            <code className="font-mono text-primary">Authorization: Bearer th_live_...</code>.
          </SubPara>

          <pre className="overflow-x-auto rounded-none border border-border bg-foreground p-4 font-mono text-xs leading-relaxed text-background">
            <code>{snippets[snippetTab]}</code>
          </pre>
        </section>
      </div>

      <DeleteConfirmDialog
        isOpen={Boolean(keyToDelete)}
        title="Revoke API Key"
        description="Any services or integrations using this API key will immediately lose access to publish events."
        warningText="This action is permanent and cannot be undone."
        confirmLabel="Revoke Key"
        isPending={isDeleting}
        onClose={() => setKeyToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
