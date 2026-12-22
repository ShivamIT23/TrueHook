import { NotFound } from "@/components/ui/not-found";
import { DOCS_URL } from "@/lib/site";

export default function NotFoundPage() {
  return (
    <NotFound
      statusCode="404"
      title="Looks like this endpoint went missing."
      description="We couldn't find the page you're looking for. It may have been moved, deleted, or never existed."
      primaryAction={{
        label: "Back to home",
        href: "/",
      }}
      secondaryAction={{
        label: "Documentation",
        href: DOCS_URL,
      }}
    />
  );
}
