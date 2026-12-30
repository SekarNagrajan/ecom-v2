// Modified by Sekar Nagarajan (2026-12-30 21:34)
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

  const thinkingLabel = t(STATUS_KEYS[statusIndex], {
    defaultValue:
      statusIndex === 0
        ? "Thinking…"
        : statusIndex === 1
          ? "Preparing…"
          : "Working on it…",
  });

  if (coldStart) {
    return (
      <div
        className="assistant-status-chip assistant-status-chip--cold"
        role="status"
        aria-live="polite"
        aria-label={t("status.wakingUp", {
          defaultValue: "Waking up the assistant",
        })}
      >
        <span className="assistant-status-chip__spinner" aria-hidden />
        <span className="assistant-status-chip__stack">
          <span className="assistant-status-chip__title">
            {t("status.wakingUp", {
              defaultValue: "Waking up the assistant",
            })}
          </span>
          <span className="assistant-status-chip__hint">
            {t("status.wakingUpHint", {
              defaultValue: "This can take about a minute.",
            })}
          </span>
        </span>
        <span className="assistant-status-chip__bar" aria-hidden>
          <span className="assistant-status-chip__bar-fill" />
        </span>
      </div>
    );
  }

  return (
    <div
      className="assistant-status-chip"
      role="status"
      aria-live="polite"
      aria-label={t("a11y.typing")}
    >
      <span className="assistant-status-chip__copy">
        <span className="assistant-status-chip__label" key={statusIndex}>
          {thinkingLabel}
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
