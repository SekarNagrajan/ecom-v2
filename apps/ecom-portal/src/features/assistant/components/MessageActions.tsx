// Modified by Sekar Nagarajan (2026-12-30 16:30)
import { AppButton } from "@solverminds/shared-ui";
import { Input, Tooltip } from "antd";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import { useAssistantFeedbackMutation } from "../api/assistant.queries";
import { useAssistantStore } from "../store/assistant.store";
import type { ChatMessage } from "../types/assistant.types";

const COPY_FEEDBACK_MS = 2000;

export function MessageActions({
  message,
  onRegenerate,
}: {
  message: ChatMessage;
  onRegenerate?: () => void;
}) {
  const { t } = useTranslation("assistant");
  const conversationId = useAssistantStore((s) => s.conversationId);
  const patchMessage = useAssistantStore((s) => s.patchMessage);
  const feedbackMutation = useAssistantFeedbackMutation();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pendingRating, setPendingRating] = useState<"up" | "down" | null>(
    null,
  );
  const [comment, setComment] = useState("");

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, COPY_FEEDBACK_MS);
    } catch {
      // Silent — no toast; icon stays as copy on failure.
    }
  }

  function openFeedback(rating: "up" | "down") {
    if (message.feedback === rating && !pendingRating) return;
    setPendingRating(rating);
    setComment("");
  }

  function closeFeedback() {
    setPendingRating(null);
    setComment("");
  }

  function submitFeedback() {
    if (!conversationId || !pendingRating) return;
    const trimmed = comment.trim();
    const rating = pendingRating;
    patchMessage(message.id, (m) => ({ ...m, feedback: rating }));
    feedbackMutation.mutate(
      {
        conversation_id: conversationId,
        rating,
        ...(trimmed ? { comment: trimmed } : {}),
      },
      {
        onSettled: () => closeFeedback(),
      },
    );
  }

  return (
    <div className="assistant-actions-wrap">
      <div className="assistant-actions">
        <Tooltip
          title={
            copied
              ? t("toasts.copied", { defaultValue: "Copied" })
              : t("actions.copy")
          }
        >
          <AppButton
            type="text"
            size="small"
            shape="circle"
            className={copied ? "assistant-actions__copied" : undefined}
            icon={
              <AppIcon icon={copied ? Icons.check : Icons.copy} size={14} />
            }
            onClick={() => void copy()}
            aria-label={
              copied
                ? t("toasts.copied", { defaultValue: "Copied" })
                : t("actions.copy")
            }
          />
        </Tooltip>
        <Tooltip title={t("actions.helpful")}>
          <AppButton
            type="text"
            size="small"
            shape="circle"
            className={[
              message.feedback === "up" || pendingRating === "up"
                ? "assistant-actions__on"
                : undefined,
              message.feedback === "up" ? "assistant-actions__filled" : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            icon={<AppIcon icon={Icons.thumbsUp} size={14} />}
            onClick={() => openFeedback("up")}
            aria-label={t("actions.helpful")}
            aria-pressed={message.feedback === "up"}
          />
        </Tooltip>
        <Tooltip title={t("actions.notHelpful")}>
          <AppButton
            type="text"
            size="small"
            shape="circle"
            className={[
              message.feedback === "down" || pendingRating === "down"
                ? "assistant-actions__on"
                : undefined,
              message.feedback === "down"
                ? "assistant-actions__filled"
                : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            icon={<AppIcon icon={Icons.thumbsDown} size={14} />}
            onClick={() => openFeedback("down")}
            aria-label={t("actions.notHelpful")}
            aria-pressed={message.feedback === "down"}
          />
        </Tooltip>
        {onRegenerate ? (
          <Tooltip title={t("actions.regenerate")}>
            <AppButton
              type="text"
              size="small"
              shape="circle"
              icon={<AppIcon icon={Icons.refreshCw} size={14} />}
              onClick={onRegenerate}
              aria-label={t("actions.regenerate")}
            />
          </Tooltip>
        ) : null}
      </div>

      {pendingRating ? (
        <div
          className="assistant-feedback-inline"
          role="form"
          aria-label={
            pendingRating === "down"
              ? t("feedback.titleDown", { defaultValue: "Not helpful" })
              : t("feedback.titleUp", { defaultValue: "Helpful" })
          }
        >
          <div className="assistant-feedback-inline__title">
            {pendingRating === "down"
              ? t("feedback.titleDown", { defaultValue: "Not helpful" })
              : t("feedback.titleUp", { defaultValue: "Helpful" })}
          </div>
          <Input.TextArea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder={t("feedback.commentPlaceholder", {
              defaultValue: "Optional comment…",
            })}
            aria-label={t("feedback.commentPlaceholder", {
              defaultValue: "Optional comment…",
            })}
          />
          <div className="assistant-feedback-inline__actions">
            <AppButton
              size="small"
              type="text"
              onClick={closeFeedback}
              disabled={feedbackMutation.isPending}
            >
              {t("actions.cancel", { defaultValue: "Cancel" })}
            </AppButton>
            <AppButton
              size="small"
              type="primary"
              loading={feedbackMutation.isPending}
              onClick={submitFeedback}
            >
              {t("feedback.submit", { defaultValue: "Submit" })}
            </AppButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
