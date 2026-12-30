// Modified by Sekar Nagarajan (2026-10-20 18:10)
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const STATUS_KEYS = [
  "status.thinking",
  "status.preparing",
  "status.working",
] as const;

/** Show cold-start copy after this many ms without a first token (Render free). */
const COLD_START_MS = 12_000;

type AssistantStatusChipProps = {
  /** Epoch ms when the wait started; defaults to mount time. */
  waitingSince?: number;
};

/** Shared thinking / preparing chip used while waiting for the first token. */
export function AssistantStatusChip({ waitingSince }: AssistantStatusChipProps) {
  const { t } = useTranslation("assistant");
  const [statusIndex, setStatusIndex] = useState(0);
  const [coldStart, setColdStart] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_KEYS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const started = waitingSince ?? Date.now();
    const remaining = Math.max(0, COLD_START_MS - (Date.now() - started));
    const id = window.setTimeout(() => setColdStart(true), remaining);
    return () => window.clearTimeout(id);
  }, [waitingSince]);

  const label = coldStart
    ? t("status.wakingUp", {
        defaultValue: "Waking up the assistant… this can take about a minute.",
      })
    : t(STATUS_KEYS[statusIndex], {
        defaultValue:
          statusIndex === 0
            ? "Thinking…"
            : statusIndex === 1
              ? "Preparing…"
              : "Working on it…",
      });

  return (
    <div
      className="assistant-status-chip"
      role="status"
      aria-live="polite"
      aria-label={t("a11y.typing")}
    >
      <span className="assistant-status-chip__pulse" aria-hidden />
      <span className="assistant-status-chip__copy">
        <span className="assistant-status-chip__label" key={coldStart ? "cold" : statusIndex}>
          {label}
        </span>
        <span className="assistant-status-chip__dots" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      </span>
    </div>
  );
}
