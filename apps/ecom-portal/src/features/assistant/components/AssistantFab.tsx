// Created by Claude — permanent floating launcher
import { Tooltip } from "antd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import { useAssistantStore } from "../store/assistant.store";
import { AssistantChatbotIcon } from "./assistant-icons";

const HINT_KEY = "assistant:fab-hint-seen";

function safeSession(op: "get" | "set"): boolean {
  try {
    if (op === "get") return window.sessionStorage.getItem(HINT_KEY) === "1";
    window.sessionStorage.setItem(HINT_KEY, "1");
  } catch {
    /* storage unavailable — hint simply replays */
  }
  return false;
}

/**
 * Primary assistant entry point: a round button pinned bottom-right on every
 * screen. Closed: chatbot icon, which morphs into the animated AI ship on
 * hover/focus. Open: the icon rotates into a close glyph and the chat window
 * sits above the button. Once per session it plays the ship morph briefly as
 * a "hello" hint (skipped for reduced-motion users and while open).
 */
export function AssistantFab() {
  const { t } = useTranslation(["assistant", "common"]);
  const open = useAssistantStore((s) => s.open);
  const setOpen = useAssistantStore((s) => s.setOpen);
  const displayMode = useAssistantStore((s) => s.displayMode);
  const [hint, setHint] = useState(false);

  // Keep FAB as the closed-state launcher; hide while open in docked shells.
  const hideWhileOpen = open && displayMode !== "floating";

  useEffect(() => {
    if (safeSession("get")) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const start = window.setTimeout(() => {
      setHint(true);
      safeSession("set");
    }, 1400);
    const stop = window.setTimeout(() => setHint(false), 1400 + 2200);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
    };
  }, []);

  // Opening the window cancels any hint in flight.
  const showHint = hint && !open;
  const label = open
    ? t("common:actions.close", { defaultValue: "Close" })
    : t("launcher.tooltip");

  return (
    <Tooltip title={label} placement="left">
      <button
        type="button"
        className={[
          "assistant-fab",
          open ? "assistant-fab--open" : undefined,
          hideWhileOpen ? "assistant-fab--hidden" : undefined,
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => setOpen(!open)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-hidden={hideWhileOpen || undefined}
        tabIndex={hideWhileOpen ? -1 : undefined}
        data-testid="assistant-fab"
      >
        <span className="assistant-fab__ring" aria-hidden />
        <span
          className={[
            "assistant-fab__icon",
            "assistant-fab__icon--chat",
            showHint ? "ai-ico-host--active" : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
          aria-hidden
        >
          <AppIcon icon={AssistantChatbotIcon} size={32} />
        </span>
        <span
          className="assistant-fab__icon assistant-fab__icon--close"
          aria-hidden
        >
          <AppIcon icon={Icons.x} size={22} />
        </span>
      </button>
    </Tooltip>
  );
}
