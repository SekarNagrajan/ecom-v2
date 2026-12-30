// Created by Sekar Nagarajan (2026-12-30 15:10)
import { AppButton } from "@solverminds/shared-ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import { useAssistantSuggestions } from "../hooks/use-assistant-suggestions";

type IconKey = keyof typeof Icons;

/** Primary shipping quick-action chips above the composer. */
const SHIPPING_ACTIONS = [
  { id: "booking", icon: "bookOpen" as const },
  { id: "tracking", icon: "mapPin" as const },
  { id: "schedules", icon: "ship" as const },
  { id: "documents", icon: "clipboardList" as const },
] as const;

const MODE_SUGGESTION_ICON: Record<string, IconKey> = {
  assistant: "sparkles",
  automation: "bot",
  sql: "barChart",
  docs: "bookOpen",
};

const SUGGESTION_KEYWORD_ICONS: Array<{ re: RegExp; icon: IconKey }> = [
  { re: /\b(book|booking|订舱|reserva|tempahan)\b/i, icon: "bookOpen" },
  { re: /\b(track|tracking|container|集装箱|contenedor|kontena)\b/i, icon: "mapPin" },
  {
    re: /\b(sail|schedule|sailing|船期|itinerario|jadual)\b/i,
    icon: "ship",
  },
  { re: /\b(vgm|cutoff|截止)\b/i, icon: "shieldCheck" },
  {
    re: /\b(si\b|shipping instruction|装船指示|instrucci[oó]n)/i,
    icon: "clipboardList",
  },
  { re: /\b(bl\b|bill of lading|提单)\b/i, icon: "fileCheck" },
  { re: /\b(rate|tariff|费率|tarifa)\b/i, icon: "dollarSign" },
  { re: /\b(carbon|碳排放)\b/i, icon: "calculator" },
  { re: /\b(sql|schema|select|查询|skema)\b/i, icon: "barChart" },
  { re: /\b(tutorial|guide|how|教程|cómo|bagaimana)\b/i, icon: "bookOpen" },
];

function iconForSuggestion(text: string, mode: string): IconKey {
  for (const entry of SUGGESTION_KEYWORD_ICONS) {
    if (entry.re.test(text)) return entry.icon;
  }
  return MODE_SUGGESTION_ICON[mode] ?? "sparkles";
}

/**
 * Compact horizontal quick-action strip placed above the composer
 * (reference-style), not centered in the chat body.
 */
export function AssistantQuickActions({
  onPick,
}: {
  onPick: (text: string) => void;
}) {
  const { t } = useTranslation("assistant");
  const { mode, items } = useAssistantSuggestions();
  const [open, setOpen] = useState(true);

  const chips =
    mode === "assistant"
      ? SHIPPING_ACTIONS.map((action) => ({
          key: action.id,
          label: t(`welcome.actions.${action.id}.label`),
          prompt: t(`welcome.actions.${action.id}.prompt`, {
            defaultValue: t(`welcome.actions.${action.id}.label`),
          }),
          icon: action.icon as IconKey,
        }))
      : items.slice(0, 4).map((text, index) => ({
          key: `s-${index}`,
          label: text,
          prompt: text,
          icon: iconForSuggestion(text, mode),
        }));

  if (!open || chips.length === 0) return null;

  return (
    <div
      className="assistant-welcome__prompts"
      role="group"
      aria-label={t("welcome.actionsLabel", {
        defaultValue: "Shipping actions",
      })}
    >
      <AppButton
        type="text"
        shape="circle"
        size="small"
        className="assistant-welcome__prompts-dismiss"
        icon={<AppIcon icon={Icons.x} size={14} />}
        onClick={() => setOpen(false)}
        aria-label={t("welcome.dismissPrompts", {
          defaultValue: "Dismiss quick actions",
        })}
      />
      <div className="assistant-welcome__chips">
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="assistant-welcome__chip"
            onClick={() => onPick(chip.prompt)}
          >
            <span className="assistant-welcome__chip-icon" aria-hidden>
              <AppIcon icon={Icons[chip.icon]} size={14} />
            </span>
            <span className="assistant-welcome__chip-label">{chip.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
