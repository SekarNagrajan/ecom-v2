// Modified by Sekar Nagarajan (2026-12-30 14:50)
import { AppButton } from "@solverminds/shared-ui";
import { useConfirm, useToast } from "@solverminds/shared-ui/hooks";
import type { MenuProps } from "antd";
import { Dropdown, Input, Tooltip, Typography } from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import type { useAssistantController } from "../hooks/use-assistant-controller";
import type { ArchivedConversation } from "../store/assistant.store";

const { Text } = Typography;

type Controller = ReturnType<typeof useAssistantController>;
type HistoryFilter = "all" | "pinned";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Relative time for recent chats; falls back to a short date after ~7 days. */
function formatHistoryTime(
  updatedAt: number,
  language: string,
): string {
  const delta = updatedAt - Date.now();
  const abs = Math.abs(delta);
  if (abs > WEEK_MS) {
    return new Intl.DateTimeFormat(language, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(updatedAt);
  }

  const rtf = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  const minutes = Math.round(delta / 60_000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(delta / 3_600_000);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  const days = Math.round(delta / 86_400_000);
  return rtf.format(days, "day");
}

/**
 * Session history pane: filter chips, search, resume, rename, pin, delete
 * (with undo), clear-all and "archive the live chat". Entries live in the
 * Zustand store and persist to sessionStorage only.
 */
export function AssistantHistory({ controller: c }: { controller: Controller }) {
  const { t, i18n } = useTranslation("assistant");
  const toast = useToast();
  const confirm = useConfirm();
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  /** Last deleted chat — powers the Undo action in the toolbar. */
  const [lastDeleted, setLastDeleted] = useState<{
    entry: ArchivedConversation;
    index: number;
  } | null>(null);

  const query = c.historyQuery.trim().toLowerCase();
  const visible = useMemo(() => {
    let list = c.archive;
    if (filter === "pinned") {
      list = list.filter((e) => e.pinned);
    }
    if (!query) return list;
    return list.filter(
      (e) =>
        e.title.toLowerCase().includes(query) ||
        e.messages.some((m) => m.text.toLowerCase().includes(query)),
    );
  }, [c.archive, filter, query]);

  const clearableCount = c.archive.filter((e) => !e.pinned).length;
  const showSecondary =
    c.hasLiveThread || Boolean(lastDeleted) || clearableCount > 0;

  function handleDelete(entry: ArchivedConversation) {
    const removed = c.deleteArchived(entry.id);
    if (!removed) return;
    toast.success(t("history.deleted", { title: entry.title }));
    setLastDeleted(removed);
  }

  function handleClearAll() {
    confirm.danger({
      title: t("history.clearConfirmTitle"),
      content: t("history.clearConfirmBody", { count: clearableCount }),
      okText: t("history.clearOk"),
      cancelText: t("actions.cancel", { defaultValue: "Cancel" }),
      onOk: () => {
        const n = c.clearArchive();
        setLastDeleted(null);
        toast.success(t("history.cleared", { count: n }));
      },
    });
  }

  function commitRename(entry: ArchivedConversation) {
    const next = renameDraft.trim();
    if (next && next !== entry.title) {
      c.renameArchived(entry.id, next);
      toast.success(t("history.renamed"));
    }
    setRenamingId(null);
    setRenameDraft("");
  }

  function rowMenuItems(entry: ArchivedConversation): MenuProps["items"] {
    return [
      {
        key: "rename",
        label: t("history.rename"),
        onClick: () => {
          setRenamingId(entry.id);
          setRenameDraft(entry.title);
          setOpenMenuId(null);
        },
      },
      {
        key: "pin",
        label: entry.pinned ? t("history.unpin") : t("history.pin"),
        onClick: () => {
          c.togglePinArchived(entry.id);
          setOpenMenuId(null);
        },
      },
      {
        key: "delete",
        danger: true,
        label: t("history.delete"),
        onClick: () => {
          handleDelete(entry);
          setOpenMenuId(null);
        },
      },
    ];
  }

  return (
    <div className="assistant-history-pane">
      <div className="assistant-history-toolbar">
        <div
          className="assistant-history-filters"
          role="tablist"
          aria-label={t("history.title")}
        >
          {(["all", "pinned"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={[
                "assistant-history-filter",
                filter === key ? "assistant-history-filter--active" : undefined,
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setFilter(key)}
            >
              {t(`history.filters.${key}`, {
                defaultValue: key === "all" ? "All" : "Pinned",
              })}
            </button>
          ))}
        </div>

        <div className="assistant-history-search-row">
          <Input
            allowClear
            size="large"
            className="assistant-history-search"
            value={c.historyQuery}
            onChange={(e) => c.setHistoryQuery(e.target.value)}
            placeholder={t("history.searchPlaceholder")}
            prefix={<AppIcon icon={Icons.search} size={14} />}
            aria-label={t("history.searchPlaceholder")}
          />
          {showSecondary ? (
            <div className="assistant-history-toolbar__actions">
              {c.hasLiveThread ? (
                <Tooltip title={t("history.archiveCurrentTooltip")}>
                  <AppButton
                    type="text"
                    shape="circle"
                    className="assistant-history-action"
                    icon={<AppIcon icon={Icons.download} size={16} />}
                    onClick={() => {
                      c.archiveCurrentThread();
                      toast.success(t("history.archived"));
                    }}
                    aria-label={t("history.archiveCurrent")}
                  />
                </Tooltip>
              ) : null}
              {lastDeleted ? (
                <Tooltip title={t("history.undo")}>
                  <AppButton
                    type="text"
                    shape="circle"
                    className="assistant-history-action"
                    icon={<AppIcon icon={Icons.refreshCw} size={16} />}
                    onClick={() => {
                      c.restoreArchived(lastDeleted.entry, lastDeleted.index);
                      setLastDeleted(null);
                      toast.success(t("history.restored"));
                    }}
                    aria-label={t("history.undo")}
                  />
                </Tooltip>
              ) : null}
              {clearableCount > 0 ? (
                <Tooltip title={t("history.clearAll")}>
                  <AppButton
                    type="text"
                    shape="circle"
                    danger
                    className="assistant-history-action assistant-history-clear"
                    icon={<AppIcon icon={Icons.trash} size={16} tone="delete" />}
                    onClick={handleClearAll}
                    aria-label={t("history.clearAll")}
                  />
                </Tooltip>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {!c.archive.length ? (
        <div className="assistant-history assistant-history--empty">
          <span className="assistant-history__empty-icon" aria-hidden>
            <AppIcon icon={Icons.history} size={24} />
          </span>
          <Text type="secondary">{t("history.empty")}</Text>
        </div>
      ) : !visible.length ? (
        <div className="assistant-history assistant-history--empty">
          <span className="assistant-history__empty-icon" aria-hidden>
            <AppIcon
              icon={filter === "pinned" ? Icons.pin : Icons.searchX}
              size={24}
            />
          </span>
          <Text type="secondary">
            {filter === "pinned" && !query
              ? t("history.filters.emptyPinned", {
                  defaultValue: "No pinned conversations.",
                })
              : t("history.noMatches", { query: c.historyQuery })}
          </Text>
        </div>
      ) : (
        <div
          className="assistant-history custom-scroll"
          role="list"
          aria-label={t("history.title")}
        >
          {visible.map((entry) => {
            const isRenaming = renamingId === entry.id;
            const menuOpen = openMenuId === entry.id;
            return (
              <div
                key={entry.id}
                role="listitem"
                className={[
                  "assistant-history__row",
                  entry.pinned ? "assistant-history__row--pinned" : undefined,
                  menuOpen ? "assistant-history__row--menu-open" : undefined,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {isRenaming ? (
                  <Input
                    autoFocus
                    size="large"
                    className="assistant-history__rename"
                    value={renameDraft}
                    maxLength={80}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onPressEnter={() => commitRename(entry)}
                    onBlur={() => commitRename(entry)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setRenamingId(null);
                        setRenameDraft("");
                      }
                    }}
                    aria-label={t("history.renameLabel")}
                  />
                ) : (
                  <button
                    type="button"
                    className="assistant-history__row-main"
                    onClick={() => c.resumeArchived(entry.id)}
                    title={t("history.resumeTooltip")}
                  >
                    <span className="assistant-history__row-title">
                      {entry.pinned ? (
                        <span
                          className="assistant-history__row-pin"
                          aria-hidden
                        >
                          <AppIcon icon={Icons.pin} size={12} />
                        </span>
                      ) : null}
                      {entry.title}
                    </span>
                    <span className="assistant-history__row-meta">
                      <span>
                        {formatHistoryTime(entry.updatedAt, i18n.language)}
                      </span>
                      <span className="assistant-history__row-meta-sep" aria-hidden>
                        ·
                      </span>
                      <span className="assistant-history__row-mode">
                        {t(`modes.${entry.mode}.badge`, {
                          defaultValue: entry.mode,
                        })}
                      </span>
                    </span>
                  </button>
                )}

                {!isRenaming ? (
                  <Dropdown
                    trigger={["click"]}
                    placement="bottomRight"
                    open={menuOpen}
                    onOpenChange={(open) =>
                      setOpenMenuId(open ? entry.id : null)
                    }
                    menu={{
                      items: rowMenuItems(entry),
                      className: "assistant-history-row-menu",
                    }}
                  >
                    <AppButton
                      type="text"
                      size="small"
                      shape="circle"
                      className={[
                        "assistant-history__more",
                        menuOpen ? "assistant-history__more--open" : undefined,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      icon={<AppIcon icon={Icons.ellipsis} size={16} />}
                      aria-label={t("history.moreActions", {
                        defaultValue: "More actions",
                      })}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </Dropdown>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
