// Created by Sekar Nagarajan (2026-12-31)
import { useAuthStore } from "@solverminds/auth";
import { AppButton } from "@solverminds/shared-ui";
import type { MenuProps } from "antd";
import { Dropdown, Tooltip } from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import {
  ASSISTANT_MODES,
  type AssistantMode,
} from "../modes/assistant-modes";

const MODE_ICON = {
  assistant: Icons.sparkles,
  automation: Icons.bot,
  sql: Icons.barChart,
  docs: Icons.bookOpen,
} as const;

const MODE_LABEL_FALLBACK: Record<AssistantMode, string> = {
  assistant: "E-Commerce Assistant",
  automation: "E-Commerce Automation",
  sql: "SQL Analysis",
  docs: "Documents & Tutorials",
};

interface AssistantModeMenuProps {
  value: AssistantMode;
  onChange: (mode: AssistantMode) => void;
}

/** Header control to switch assistant / automation / sql / docs modes. */
export function AssistantModeMenu({ value, onChange }: AssistantModeMenuProps) {
  const { t } = useTranslation("assistant");
  const [open, setOpen] = useState(false);
  const capabilities = useAuthStore((s) => s.user?.capabilities ?? []);
  const hasSql = capabilities.includes("SQL");

  const visibleModes = useMemo(
    () =>
      ASSISTANT_MODES.filter((mode) => mode !== "sql" || hasSql),
    [hasSql],
  );

  const items: MenuProps["items"] = [
    {
      type: "group",
      label: t("modes.label", { defaultValue: "Assistant mode" }),
      children: visibleModes.map((mode) => ({
        key: mode,
        icon: <AppIcon icon={MODE_ICON[mode]} size={16} />,
        label: (
          <span className="assistant-mode-menu__row">
            <span>
              {t(`modes.${mode}.label`, {
                defaultValue: MODE_LABEL_FALLBACK[mode],
              })}
            </span>
            {value === mode ? (
              <AppIcon icon={Icons.check} size={14} />
            ) : null}
          </span>
        ),
      })),
    },
  ];

  const modeLabel = t("actions.assistantMode", {
    defaultValue: "Assistant mode",
  });

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      menu={{
        items,
        selectable: true,
        selectedKeys: [value],
        onClick: ({ key }) => {
          onChange(key as AssistantMode);
          setOpen(false);
        },
        className: "assistant-mode-menu",
      }}
    >
      <Tooltip title={modeLabel}>
        <AppButton
          type="text"
          shape="circle"
          className={open ? "assistant-header-action--active" : undefined}
          icon={<AppIcon icon={MODE_ICON[value]} size={16} />}
          aria-label={modeLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          data-testid="assistant-mode-menu"
        />
      </Tooltip>
    </Dropdown>
  );
}
