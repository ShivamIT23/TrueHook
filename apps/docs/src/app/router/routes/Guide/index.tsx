import { AlertTriangle, ArrowLeft, ArrowRight, Code2 } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { CodeBlock } from "@/components/common/CodeBlock";
import { DocsShell } from "@/components/layout/DocsShell";
import { GUIDES } from "@/data/guides";

const DOCS_ORIGIN = "https://docs.truehook.opnixlabs.com";

export function GuideRoute() {
  const { pathname } = useLocation();
  const currentIndex = GUIDES.findIndex((g) => g.slug === pathname);
  const guide = currentIndex >= 0 ? GUIDES[currentIndex] : GUIDES[0];
  const prevGuide = currentIndex > 0 ? GUIDES[currentIndex - 1] : null;
  const nextGuide =
    currentIndex >= 0 && currentIndex < GUIDES.length - 1
      ? GUIDES[currentIndex + 1]
      : null;

  useEffect(() => {
    document.title =
      guide.slug === "/"
        ? "Developer Documentation | TrueHook"
        : `${guide.title} | TrueHook Docs`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", guide.summary);
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", `${DOCS_ORIGIN}${guide.slug}`);
    }
  }, [guide]);

  return (
    <DocsShell>
      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-8 lg:px-10 pb-24">
        {/* Category & Title */}
        <div className="border-b border-border pb-6 mb-8">
          <div className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            {guide.category}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {guide.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {guide.summary}
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {section.heading}
              </h2>

              {section.body.map((paragraph, idx) => (
                <p
                  key={`${section.heading}-p-${idx}`}
                  className="text-sm leading-relaxed text-foreground/90"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && (
                <ul className="space-y-2 border-l-2 border-primary pl-4">
                  {section.bullets.map((bullet, idx) => (
                    <li
                      key={`${section.heading}-b-${idx}`}
                      className="text-sm leading-relaxed text-foreground/90"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <div className="border border-primary/40 bg-primary/5 p-4">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {section.callout.title}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/90">
                    {section.callout.text}
                  </p>
                </div>
              )}

              {section.table && (
                <div className="overflow-x-auto border border-border">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border bg-secondary2">
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            className="px-3.5 py-2.5 font-mono font-semibold uppercase tracking-wider text-foreground"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, rIdx) => (
                        <tr
                          key={`${section.heading}-r-${rIdx}`}
                          className="border-b border-border last:border-b-0"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={`${section.heading}-c-${rIdx}-${cIdx}`}
                              className={`px-3.5 py-2.5 ${
                                cIdx === 0
                                  ? "font-mono font-medium text-primary"
                                  : "text-foreground/90"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.code?.map((snippet) => (
                <CodeBlock
                  key={snippet.title}
                  title={snippet.title}
                  language={snippet.language}
                  code={snippet.code}
                />
              ))}
            </section>
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="mt-14 pt-6 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {prevGuide ? (
            <Link
              to={prevGuide.slug}
              className="flex items-center gap-2 border border-border bg-card px-4 py-3 text-xs font-medium text-foreground hover:bg-foreground hover:text-background transition-all duration-150"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                <span className="block font-mono text-[10px] uppercase opacity-70">
                  Previous
                </span>
                {prevGuide.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextGuide ? (
            <Link
              to={nextGuide.slug}
              className="flex items-center justify-end gap-2 border border-border bg-card px-4 py-3 text-xs font-medium text-foreground hover:bg-foreground hover:text-background transition-all duration-150 text-right"
            >
              <span>
                <span className="block font-mono text-[10px] uppercase opacity-70">
                  Next
                </span>
                {nextGuide.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              to="/reference"
              className="flex items-center justify-end gap-2 border border-primary bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground hover:bg-background hover:text-primary transition-all duration-150 text-right"
            >
              <span>
                <span className="block font-mono text-[10px] uppercase opacity-80">
                  Explore Endpoints
                </span>
                OpenAPI Reference (Scalar)
              </span>
              <Code2 className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </article>
    </DocsShell>
  );
}
