// Created by Sekar Nagarajan (2026-12-30 14:35)
import { AppButton } from "@solverminds/shared-ui";
import type { MenuProps } from "antd";
import { Dropdown, Tooltip } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../components/icons";
import type { AssistantDisplayMode } from "../store/assistant.store";

const DISPLAY_MODES: AssistantDisplayMode[] = ["floating", "sidebar"];

const MODE_ICON = {
  floating: Icons.picture,
  sidebar: Icons.panelRight,
} as const;

interface AssistantDisplayModeMenuProps {
  value: AssistantDisplayMode;
  onChange: (mode: AssistantDisplayMode) => void;
}

/** “Switch to” control for floating / sidebar shells. */
export function AssistantDisplayModeMenu({
  value,
  onChange,
}: AssistantDisplayModeMenuProps) {
  const { t } = useTranslation("assistant");
  const [open, setOpen] = useState(false);

  const items: MenuProps["items"] = [
    {
      type: "group",
      label: t("actions.switchTo", { defaultValue: "Switch to" }),
      children: DISPLAY_MODES.map((mode) => ({
        key: mode,
        icon: <AppIcon icon={MODE_ICON[mode]} size={16} />,
        label: (
          <span className="assistant-display-mode-menu__row">
            <span>
              {t(`displayModes.${mode}`, {
                defaultValue: mode === "floating" ? "Floating" : "Sidebar",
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
          onChange(key as AssistantDisplayMode);
          setOpen(false);
        },
        className: "assistant-display-mode-menu",
      }}
    >
      <Tooltip title={t("actions.displayMode", { defaultValue: "Display mode" })}>
        <AppButton
          type="text"
          shape="circle"
          className={
            open ? "assistant-header-action--active" : undefined
          }
          icon={<AppIcon icon={MODE_ICON[value]} size={16} />}
          aria-label={t("actions.displayMode", {
            defaultValue: "Display mode",
          })}
          aria-haspopup="menu"
          aria-expanded={open}
          data-testid="assistant-display-mode"
        />
      </Tooltip>
    </Dropdown>
  );
}
