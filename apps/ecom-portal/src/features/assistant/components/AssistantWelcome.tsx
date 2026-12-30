// Modified by Sekar Nagarajan (2026-12-30 15:10)
import { Typography } from "antd";
import { useTranslation } from "react-i18next";

import { AppIcon } from "../../../components/icons";
import { useAssistantStore } from "../store/assistant.store";
import { AssistantBotAvatarIcon } from "./assistant-icons";

const { Title } = Typography;

/** Centered welcome hero only — quick actions sit above the composer. */
export function AssistantWelcome() {
  const { t } = useTranslation("assistant");
  const mode = useAssistantStore((s) => s.mode);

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
    </div>
  );
}
