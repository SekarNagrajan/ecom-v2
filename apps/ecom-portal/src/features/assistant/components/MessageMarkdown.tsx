// Modified by Sekar Nagarajan (2026-10-20 14:14)
import { Link } from "@tanstack/react-router";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const markdownComponents: Components = {
  a: ({ href = "", children }) =>
    href.startsWith("/app/") ? (
      <Link to={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  img: () => null,
  // Wide tables scroll inside the message instead of stretching the panel.
  table: ({ children }) => (
    <div className="assistant-md__table-wrap">
      <table>{children}</table>
    </div>
  ),
};

/** Turn a dense one-block caption into short paragraphs for the note panel. */
function formatNoteText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (/\n\s*\n/.test(trimmed)) return trimmed;
  // "Sentence one. Sentence two." → separate paragraphs for readable stacking.
  return trimmed.replace(/([.!?])\s+(?=[A-Z“"‘])/g, "$1\n\n");
}

export function MessageMarkdown({
  text,
  variant = "default",
}: {
  text: string;
  /** Compact caption under a result card (softer, clearer hierarchy). */
  variant?: "default" | "note";
}) {
  const body = variant === "note" ? formatNoteText(text) : text;
  return (
    <div
      className={
        variant === "note" ? "assistant-md assistant-md--note" : "assistant-md"
      }
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
