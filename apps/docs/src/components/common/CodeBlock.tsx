import { Check, Copy } from "lucide-react";
import { useState } from "react";

export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

export function CodeBlock({ code, language = "bash", title }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <div className="my-4 border border-border bg-foreground text-background">
      <div className="flex items-center justify-between border-b border-background/15 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-primary font-semibold">
            {language}
          </span>
          {title && (
            <span className="font-mono text-[11px] text-background/70">
              — {title}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 border border-background/20 px-2 py-0.5 font-mono text-[11px] text-background hover:bg-background hover:text-foreground transition-all duration-150 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-primary" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
