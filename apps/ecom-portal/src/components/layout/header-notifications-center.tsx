// Modified by Sekar Nagarajan (2026-12-30 11:25) — right slide-out notification drawer
/**
 * Header bell: unread badge from the polled alert feed. Opens a modern
 * right-side AppDrawer with smooth open/close motion on every viewport.
 */
import {
  AppButton,
  AppDrawer,
  AppNotificationCenter,
  type AppNotificationItem,
  type AppNotificationSeverity,
} from "@solverminds/shared-ui";
import { useNavigate } from "@tanstack/react-router";
import { Badge, Tooltip, Typography, theme } from "antd";
import { useEffect, useState } from "react";

import {
  useAlertLogsQuery,
  useMarkAlertReadMutation,
  useMarkAllAlertsReadMutation,
} from "../../features/user-modules/api/user-modules.queries";
import type { AlertHistoryLog } from "../../features/user-modules/types/user-modules.types";
import { useResponsiveLayout } from "../../hooks/use-responsive-layout";
import { AppIcon, Icons, NavIcons } from "../icons";
import { formatAlertRelativeTime } from "./format-alert-relative-time";

const { Text, Title } = Typography;

const CATEGORY_SHORT: Record<AlertHistoryLog["category"], string> = {
  BOOKING: "Booking",
  SI: "SI",
  BL: "B/L",
  SCHEDULE: "Schedule",
  PAYMENT: "Payment",
};

/** Same module icons as AuthenticatedSidebar. */
const CATEGORY_ICON: Record<AlertHistoryLog["category"], (typeof NavIcons)[keyof typeof NavIcons]> =
  {
    BOOKING: NavIcons.booking,
    SI: NavIcons.shippingInstruction,
    BL: NavIcons.billOfLading,
    SCHEDULE: NavIcons.schedules,
    PAYMENT: NavIcons.payments,
  };

const CATEGORY_CHIPS = [
  { key: "BOOKING", label: "Booking" },
  { key: "SI", label: "SI" },
  { key: "BL", label: "B/L" },
  { key: "SCHEDULE", label: "Schedule" },
  { key: "PAYMENT", label: "Payment" },
];

const DRAWER_WIDTH_DESKTOP = 420;
const DRAWER_WIDTH_MOBILE = "100%";

/** Spec §6.2 — severity from event text, not category. */
export function resolveSeverity(log: AlertHistoryLog): AppNotificationSeverity {
  const t = `${log.title} ${log.message}`.toLowerCase();
  if (/(fail|declin|reject|cancel|overdue|error)/.test(t)) return "error";
  if (/(confirm|validat|approv|received|released final|paid|success)/.test(t)) return "success";
  if (/(eta|etd|amend|revis|delay|change|pending|awaiting)/.test(t)) return "warning";
  return "info";
}

/** Build a detail (or list fallback) path for the alert's resolved route id. */
export function resolveActionHref(log: AlertHistoryLog, severity: AppNotificationSeverity): string {
  // Prefer routeId only for detail deep-links. Falling back to raw referenceNo
  // (often an LRP book number) caused /api/booking|si/:id 404s when the mock
  // runtime overlay was stale relative to alert fixtures.
  const key = (log.routeId || "").trim();
  const enc = key ? encodeURIComponent(key) : "";

  switch (log.category) {
    case "BOOKING":
      return enc ? `/app/booking/${enc}` : "/app/booking";
    case "SI":
      return enc ? `/app/shipping-instruction/${enc}` : "/app/shipping-instruction";
    case "BL":
      return enc ? `/app/bl/${enc}` : "/app/bl";
    case "SCHEDULE":
      return "/app/schedules";
    case "PAYMENT":
      return severity === "error" ? "/app/payments" : "/app/payments";
    default:
      return "/app/dashboard";
  }
}

function resolveAction(
  log: AlertHistoryLog,
  severity: AppNotificationSeverity,
): AppNotificationItem["action"] {
  const href = resolveActionHref(log, severity);
  switch (log.category) {
    case "BOOKING":
      return { label: "View booking", href };
    case "SI":
      return { label: "Open SI", href };
    case "BL": {
      const draft = /draft/i.test(`${log.title} ${log.message}`);
      return { label: draft ? "Verify draft" : "View B/L", href };
    }
    case "SCHEDULE":
      return { label: "View schedule", href };
    case "PAYMENT":
      return {
        label: severity === "error" ? "Retry payment" : "View receipt",
        href,
      };
    default:
      return { label: "Open", href };
  }
}

function toNotificationItem(log: AlertHistoryLog): AppNotificationItem {
  const severity = resolveSeverity(log);
  const Icon = CATEGORY_ICON[log.category] ?? NavIcons.dashboard;
  const iso = log.timestampIso;
  return {
    id: log.id,
    title: log.title,
    message: log.message,
    timestamp: iso ? formatAlertRelativeTime(iso) : log.timestamp,
    timestampIso: iso,
    read: log.isRead,
    category: log.category,
    categoryShortLabel: CATEGORY_SHORT[log.category],
    severity,
    reference: log.referenceNo || undefined,
    icon: <AppIcon icon={Icon} size={14} variant="nav" />,
    action: resolveAction(log, severity),
  };
}

export interface HeaderNotificationsCenterProps {
  onOpenPreferences: () => void;
}

export function HeaderNotificationsCenter({ onOpenPreferences }: HeaderNotificationsCenterProps) {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const { useMobileNav } = useResponsiveLayout();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  const logsQuery = useAlertLogsQuery(true);
  const markRead = useMarkAlertReadMutation();
  const markAllRead = useMarkAllAlertsReadMutation();

  const items = (logsQuery.data ?? []).map(toNotificationItem);
  const unreadCount = items.filter((item) => !item.read).length;

  // Keep the page behind the drawer from scrolling (double scrollbar).
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const { body } = document;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarGap = window.innerWidth - html.clientWidth;

    html.classList.add("app-header-notifications-open");
    body.classList.add("app-header-notifications-open");
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }

    return () => {
      html.classList.remove("app-header-notifications-open");
      body.classList.remove("app-header-notifications-open");
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    if (next) setSession((value) => value + 1);
    setOpen(next);
  };

  const handleOpenPreferences = () => {
    setOpen(false);
    onOpenPreferences();
  };

  const goToItem = (item: AppNotificationItem) => {
    markRead.mutate(item.id);
    const href = item.action?.href;
    setOpen(false);
    if (!href) return;
    window.setTimeout(() => {
      void navigate({ to: href });
    }, 0);
  };

  const panel = (
    <AppNotificationCenter
      key={session}
      variant="drawer"
      categoryFilter
      categories={CATEGORY_CHIPS}
      items={items}
      loading={logsQuery.isLoading}
      error={logsQuery.isError}
      onRetry={() => void logsQuery.refetch()}
      onMarkRead={(item) => markRead.mutate(item.id)}
      onMarkAllRead={() => markAllRead.mutate()}
      onAction={goToItem}
      ariaLabel="Notifications"
      footer={
        <AppButton type="link" size="small" onClick={handleOpenPreferences}>
          Manage alert preferences
        </AppButton>
      }
    />
  );

  const trigger = (
    <span className="app-header-notifications-trigger">
      <Tooltip
        title={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
            : "Notifications"
        }
        open={open ? false : undefined}
      >
        <Badge
          count={unreadCount}
          size="small"
          overflowCount={99}
          offset={[-4, 4]}
          color={token.colorError}
          styles={{ indicator: { boxShadow: `0 0 0 1px ${token.colorBgContainer}` } }}
        >
          <AppButton
            type="text"
            shape="circle"
            className="app-header-action"
            icon={<AppIcon icon={Icons.bell} size={16} />}
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
            aria-haspopup="dialog"
            aria-expanded={open}
            style={{ color: token.colorTextSecondary }}
            onClick={() => handleOpenChange(true)}
          />
        </Badge>
      </Tooltip>
    </span>
  );

  return (
    <>
      {trigger}
      <AppDrawer
        open={open}
        onClose={() => handleOpenChange(false)}
        placement="right"
        width={useMobileNav ? DRAWER_WIDTH_MOBILE : DRAWER_WIDTH_DESKTOP}
        destroyOnHidden
        classNames={{
          header: "app-header-notifications-drawer__header-wrap",
          body: "app-header-notifications-drawer custom-scroll",
        }}
        styles={{
          body: {
            padding: token.paddingSM,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          },
          mask: {
            backdropFilter: "blur(2px)",
          },
        }}
        title={
          <div className="app-header-notifications-drawer__header">
            <span className="app-header-notifications-drawer__icon app-icon-inherit">
              <AppIcon icon={Icons.bell} size={20} />
            </span>
            <div className="app-header-notifications-drawer__brand-copy">
              <Text className="app-header-notifications-drawer__eyebrow">Alerts</Text>
              <Title level={5} className="app-header-notifications-drawer__heading">
                Notifications
                {unreadCount > 0 ? (
                  <Text type="secondary" className="app-header-notifications-drawer__count">
                    {` · ${unreadCount} unread`}
                  </Text>
                ) : null}
              </Title>
            </div>
          </div>
        }
      >
        {panel}
      </AppDrawer>
    </>
  );
}
