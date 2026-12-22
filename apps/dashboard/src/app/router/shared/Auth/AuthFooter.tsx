interface AuthFooterProps {
  actionText: string;
}

const SITE_URL = "https://truehook.opnixlabs.com";

export function AuthFooter({ actionText }: AuthFooterProps) {
  return (
    <footer className="mt-8 text-center text-xs text-foreground/50">
      By {actionText}, you agree to our{" "}
      <a
        href={`${SITE_URL}/terms`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-foreground/80 transition-colors"
      >
        Terms of Service
      </a>
      ,{" "}
      <a
        href={`${SITE_URL}/privacy`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-foreground/80 transition-colors"
      >
        Privacy Policy
      </a>
      , and{" "}
      <a
        href={`${SITE_URL}/cookies`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-foreground/80 transition-colors"
      >
        Cookie Policy
      </a>
      .
    </footer>
  );
}
