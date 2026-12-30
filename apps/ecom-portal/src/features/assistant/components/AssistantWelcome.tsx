// Modified by Sekar Nagarajan (2026-12-30 12:25)
import { Typography } from "antd";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import { useAssistantSuggestions } from "../hooks/use-assistant-suggestions";
import { AssistantBotAvatarIcon } from "./assistant-icons";

const { Title } = Typography;

type IconKey = keyof typeof Icons;

/** Shipping quick-action tiles on the welcome screen. */
const SHIPPING_ACTIONS = [
  { id: "booking", icon: "bookOpen" as const },
  { id: "tracking", icon: "mapPin" as const },
  { id: "schedules", icon: "ship" as const },
  { id: "documents", icon: "clipboardList" as const },
] as const;

/** Fallback icon when a suggestion belongs to the current module. */
const MODULE_SUGGESTION_ICON: Record<string, IconKey> = {
  booking: "bookOpen",
  tracking: "mapPin",
  schedules: "ship",
  "shipping-instruction": "clipboardList",
  rates: "dollarSign",
  vgm: "shieldCheck",
  bl: "fileCheck",
  carbon: "calculator",
  default: "sparkles",
};

const MODE_SUGGESTION_ICON: Record<string, IconKey> = {
  assistant: "sparkles",
  automation: "bot",
  sql: "barChart",
  docs: "bookOpen",
};

/** Keyword → icon for per-row suggestion icons (checked in order). */
const SUGGESTION_KEYWORD_ICONS: Array<{ re: RegExp; icon: IconKey }> = [
  { re: /\b(book|booking|订舱|reserva|tempahan)\b/i, icon: "bookOpen" },
  { re: /\b(track|tracking|container|集装箱|contenedor|kontena)\b/i, icon: "mapPin" },
  {
    re: /\b(sail|schedule|sailing|船期|itinerario|jadual)\b/i,
    icon: "ship",
  },
  {
    re: /\b(vgm|cutoff|截止)\b/i,
    icon: "shieldCheck",
  },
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

function iconForSuggestion(
  text: string,
  module: string,
  mode: string,
): IconKey {
  for (const entry of SUGGESTION_KEYWORD_ICONS) {
    if (entry.re.test(text)) return entry.icon;
  }
  if (mode === "assistant") {
    return MODULE_SUGGESTION_ICON[module] ?? "sparkles";
  }
  return MODE_SUGGESTION_ICON[mode] ?? "sparkles";
}

/** Centered hero + shipping action tiles + contextual suggestion rows. */
export function AssistantWelcome({
  onPick,
}: {
  onPick: (text: string) => void;
}) {
  const { t } = useTranslation("assistant");
  const { module, mode, items } = useAssistantSuggestions();

  return (
    <div className="assistant-welcome custom-scroll">
      <div className="assistant-welcome__hero">
        <span className="assistant-welcome__avatar" aria-hidden>
          <AppIcon icon={AssistantBotAvatarIcon} size={44} />
        </span>
        <Title level={4} className="assistant-welcome__title">
          {t(`modes.${mode}.welcomeTitle`, {
            defaultValue: t("welcome.title"),
          })}
        </Title>
        <p className="assistant-welcome__body">
          {t(`modes.${mode}.welcomeBody`, {
            defaultValue: t("welcome.body"),
          })}
        </p>
      </div>

      {mode === "assistant" ? (
        <div
          className="assistant-welcome__actions"
          role="group"
          aria-label={t("welcome.actionsLabel", {
            defaultValue: "Shipping actions",
          })}
        >
          {SHIPPING_ACTIONS.map((action) => (
            <button
              key={action.id}
              type="button"
              className="assistant-welcome__action"
              onClick={() =>
                onPick(
                  t(`welcome.actions.${action.id}.prompt`, {
                    defaultValue: t(`welcome.actions.${action.id}.label`),
                  }),
                )
              }
            >
              <span className="assistant-welcome__action-icon" aria-hidden>
                <AppIcon icon={Icons[action.icon]} size={18} />
              </span>
              <span className="assistant-welcome__action-label">
                {t(`welcome.actions.${action.id}.label`)}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="assistant-welcome__suggestions assistant-suggestions">
        {items.map((text) => {
          const iconKey = iconForSuggestion(text, module, mode);
          return (
            <button
              key={text}
              type="button"
              className="assistant-suggestion"
              onClick={() => onPick(text)}
            >
              <span className="assistant-suggestion__icon" aria-hidden>
                <AppIcon icon={Icons[iconKey]} size={16} />
              </span>
              <span className="assistant-suggestion__label">{text}</span>
              <span className="assistant-suggestion__go" aria-hidden>
                <AppIcon icon={Icons.arrowRight} size={14} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
