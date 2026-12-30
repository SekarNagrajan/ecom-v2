// Modified by Sekar Nagarajan (2026-12-30 21:34)
import { AppButton, AppTextarea } from "@solverminds/shared-ui";
import { Tooltip } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import { ensureBlocks } from "../store/assistant.store";
import type { AssistantCard, ChatMessage } from "../types/assistant.types";
import { citationOpenPath } from "../utils/citation-routes";
import { AssistantAvatar } from "./AssistantAvatar";
import { AssistantStatusChip } from "./AssistantStatusChip";
import { ActionCard } from "./cards/ActionCard";
import { CitationChips } from "./cards/CitationChips";
import { MessageActions } from "./MessageActions";
import { MessageMarkdown } from "./MessageMarkdown";
import { ToolStatusGroup } from "./ToolStatusGroup";
import { ToolStatusRow } from "./ToolStatusRow";

/** Screen each tool_result card already links to — used to hide duplicate citations. */
const TOOL_RESULT_ROUTE: Record<string, string> = {
  track_shipment: "/app/tracking",
  search_schedules: "/app/schedules",
  list_bookings: "/app/booking",
  get_booking: "/app/booking",
  list_shipping_instructions: "/app/shipping-instruction",
  list_bills_of_lading: "/app/bl",
  list_vgm: "/app/vgm",
  list_cro: "/app/cro",
  list_delivery_orders: "/app/delivery-order",
  list_arrival_notices: "/app/arrival-notice",
};

function isWaitingForContent(m: ChatMessage): boolean {
  return (
    m.role === "assistant" &&
    (m.status === "streaming" || m.status === "complete") &&
    ensureBlocks(m).length === 0 &&
    !m.error
  );
}

function successfulToolResultCards(m: ChatMessage): AssistantCard[] {
  return ensureBlocks(m)
    .filter(
      (b): b is Extract<typeof b, { type: "card" }> =>
        b.type === "card" &&
        b.card.kind === "tool_result" &&
        b.card.ok !== false,
    )
    .map((b) => b.card);
}

/** When a result card already shows the answer, skip the green “checked” chips. */
function shouldShowToolStatusGroup(
  successfulRuns: ChatMessage["tools"],
  cards: AssistantCard[],
): boolean {
  if (successfulRuns.length === 0) return false;
  const covered = new Set(cards.map((c) => c.name));
  return successfulRuns.some((run) => !covered.has(run.tool));
}

export function MessageBubble({
  message: m,
  onRetry,
  onRegenerate,
  onEditResend,
  editDisabled = false,
}: {
  message: ChatMessage;
  onRetry: () => void;
  onRegenerate?: () => void;
  onEditResend?: (messageId: string, text: string) => void;
  editDisabled?: boolean;
}) {
  const { t, i18n } = useTranslation("assistant");
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(m.text);
  const [copied, setCopied] = useState(false);
  const time = new Intl.DateTimeFormat(i18n.language, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(m.createdAt);

  if (m.role === "user") {
    const canAct = Boolean(onEditResend) && !editDisabled;

    function startEdit() {
      setEditDraft(m.text);
      setEditing(true);
    }

    function cancelEdit() {
      setEditing(false);
      setEditDraft(m.text);
    }

    function submitEdit() {
      const next = editDraft.trim();
      if (!next || !onEditResend) return;
      setEditing(false);
      onEditResend(m.id, next);
    }

    async function copyUser() {
      try {
        await navigator.clipboard.writeText(m.text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // Silent failure — keep copy icon.
      }
    }

    function retryUser() {
      if (!onEditResend || !m.text.trim()) return;
      onEditResend(m.id, m.text);
    }

    return (
      <div className="assistant-row assistant-row--user">
        <div className="assistant-bubble-stack assistant-bubble-stack--user">
          {editing ? (
            <div className="assistant-bubble assistant-bubble--user-edit">
              <AppTextarea
                className="assistant-user-edit__input"
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                autoSize={{ minRows: 2, maxRows: 8 }}
                autoFocus
                aria-label={t("actions.editMessage", {
                  defaultValue: "Edit message",
                })}
              />
              <div className="assistant-user-edit__actions">
                <AppButton size="small" type="text" onClick={cancelEdit}>
                  {t("actions.cancel", { defaultValue: "Cancel" })}
                </AppButton>
                <AppButton
                  size="small"
                  type="primary"
                  disabled={!editDraft.trim()}
                  onClick={submitEdit}
                >
                  {t("actions.send", { defaultValue: "Send" })}
                </AppButton>
              </div>
            </div>
          ) : (
            <div className="assistant-bubble assistant-bubble--user">{m.text}</div>
          )}
          <div className="assistant-meta assistant-meta--user">
            <span className="assistant-time">{time}</span>
            {canAct && !editing ? (
              <div className="assistant-actions assistant-actions--user">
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
                    className={[
                      "assistant-user-edit-btn",
                      copied ? "assistant-actions__copied" : undefined,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    icon={
                      <AppIcon
                        icon={copied ? Icons.check : Icons.copy}
                        size={14}
                      />
                    }
                    onClick={() => void copyUser()}
                    aria-label={
                      copied
                        ? t("toasts.copied", { defaultValue: "Copied" })
                        : t("actions.copy")
                    }
                  />
                </Tooltip>
                <Tooltip
                  title={t("actions.editMessage", {
                    defaultValue: "Edit message",
                  })}
                >
                  <AppButton
                    type="text"
                    size="small"
                    shape="circle"
                    className="assistant-user-edit-btn"
                    icon={<AppIcon icon={Icons.pencil} size={14} />}
                    onClick={startEdit}
                    aria-label={t("actions.editMessage", {
                      defaultValue: "Edit message",
                    })}
                  />
                </Tooltip>
                <Tooltip title={t("actions.retry")}>
                  <AppButton
                    type="text"
                    size="small"
                    shape="circle"
                    className="assistant-user-edit-btn"
                    icon={<AppIcon icon={Icons.refreshCw} size={14} />}
                    onClick={retryUser}
                    aria-label={t("actions.retry")}
                  />
                </Tooltip>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const isError = m.status === "error";

  // Empty streaming placeholder — show status chip instead of a blank bubble.
  if (isWaitingForContent(m) && m.status === "streaming") {
    return (
      <div className="assistant-row assistant-row--status">
        <AssistantAvatar />
        <AssistantStatusChip waitingSince={m.createdAt} />
      </div>
    );
  }

  const blocks = ensureBlocks(m);
  // Caret belongs to the last text block only, while that block is streaming.
  const lastTextBlockId = [...blocks]
    .reverse()
    .find((b) => b.type === "text")?.id;

  // Once the message is no longer streaming, collapse all successful tool rows
  // into a single expandable summary (rendered at the first such block); failed
  // and still-running rows keep rendering individually. When a tool_result card
  // already presents the answer, skip the green status chips entirely.
  const isStreaming = m.status === "streaming";
  const successfulRuns = m.tools.filter((r) => r.status === "done");
  const resultCards = successfulToolResultCards(m);
  const showToolGroup =
    !isStreaming && shouldShowToolStatusGroup(successfulRuns, resultCards);
  const firstDoneToolBlockId = showToolGroup
    ? blocks.find(
        (b) =>
          b.type === "tool" &&
          m.tools.find((r) => r.callId === b.callId)?.status === "done",
      )?.id
    : undefined;
  const cardRoutes = new Set(
    resultCards
      .map((c) => c.route ?? TOOL_RESULT_ROUTE[c.name])
      .filter((r): r is string => Boolean(r)),
  );
  const citations = m.citations.filter((cite) => {
    const path = citationOpenPath(cite.route);
    return !path || !cardRoutes.has(path);
  });

  return (
    <div className="assistant-row">
      <AssistantAvatar />
      <div
        className={[
          "assistant-content",
          isError ? "assistant-content--error" : undefined,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {blocks.map((block, index) => {
          switch (block.type) {
            case "text": {
              // Text that follows a result card is a caption, not a second dump.
              const precedesCard =
                index > 0 &&
                blocks.slice(0, index).some((b) => b.type === "card");
              const noteVariant = precedesCard && resultCards.length > 0;
              return (
                <div
                  key={block.id}
                  className={[
                    "assistant-block",
                    "assistant-block--text",
                    noteVariant ? "assistant-block--note" : undefined,
                    m.status === "streaming" && block.id === lastTextBlockId
                      ? "assistant-caret"
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <MessageMarkdown
                    text={block.text}
                    variant={noteVariant ? "note" : "default"}
                  />
                </div>
              );
            }
            case "tool": {
              const run = m.tools.find((t) => t.callId === block.callId);
              if (!run) return null;
              // Successful rows collapse into one group once streaming ends —
              // or are omitted when a result card already covers them.
              if (!isStreaming && run.status === "done") {
                if (!showToolGroup || block.id !== firstDoneToolBlockId) {
                  return null;
                }
                return (
                  <div key={block.id} className="assistant-block">
                    <ToolStatusGroup runs={successfulRuns} />
                  </div>
                );
              }
              return (
                <div key={block.id} className="assistant-block">
                  <ToolStatusRow run={run} />
                </div>
              );
            }
            case "card":
              return (
                <div key={block.id} className="assistant-block assistant-block--card">
                  <ActionCard card={block.card} />
                </div>
              );
            default: {
              const _exhaustive: never = block;
              void _exhaustive;
              return null;
            }
          }
        })}
        {citations.length ? <CitationChips citations={citations} /> : null}
        {isError ? (
          <>
            <div>
              {t(`errors.${m.error?.code ?? "INTERNAL"}`, {
                defaultValue: t("errors.INTERNAL"),
              })}
            </div>
            {m.error?.retryable ? (
              <AppButton
                size="small"
                icon={<AppIcon icon={Icons.refreshCw} size={14} />}
                onClick={onRetry}
              >
                {t("actions.retry")}
              </AppButton>
            ) : null}
          </>
        ) : null}
        {m.status === "stopped" ? (
          <div className="assistant-bubble__stopped">{t("stopped")}</div>
        ) : null}
        <div className="assistant-meta">
          <span className="assistant-time">{time}</span>
          {m.status === "complete" ? (
            <MessageActions message={m} onRegenerate={onRegenerate} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
