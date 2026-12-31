// Modified by Sekar Nagarajan (2026-10-20 14:14)
import { AppButton } from "@solverminds/shared-ui";
import { useNavigate } from "@tanstack/react-router";
import { Progress, Tag, Typography } from "antd";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { AppIcon, Icons } from "../../../../components/icons";
import { getStatusDisplay } from "../../utils/status-labels";

interface TrackingData {
  found?: boolean;
  searchKey?: string;
  bookingNo?: string;
  blNo?: string;
  vessel?: string;
  voyage?: string;
  pol?: string;
  pod?: string;
  progressPercent?: number;
  containers?: Array<{
    containerNo?: string;
    status?: string;
    lastLocation?: string;
    latestActivity?: string;
  }>;
  search_type?: string;
  search_value?: string;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="assistant-card__fact">
      <dt className="assistant-card__fact-label">{label}</dt>
      <dd className="assistant-card__fact-value">{children}</dd>
    </div>
  );
}

export function TrackingResultCard({ data }: { data: unknown }) {
  const { t } = useTranslation("assistant");
  const navigate = useNavigate();
  const d = (data ?? {}) as TrackingData;

  if (d.found === false) {
    return (
      <div className="assistant-card assistant-card--tracking">
        <div className="assistant-card__head">
          <Typography.Title level={5} className="assistant-card__title">
            {t("cards.tracking.title")}
          </Typography.Title>
          <Tag>{t("cards.tracking.notFound")}</Tag>
        </div>
      </div>
    );
  }

  const first = d.containers?.[0];
  const trackingNumber = first?.containerNo ?? d.searchKey ?? d.search_value;
  const status = first?.status
    ? getStatusDisplay("track_shipment", first.status)
    : null;
  const progress =
    typeof d.progressPercent === "number" && Number.isFinite(d.progressPercent)
      ? Math.max(0, Math.min(100, Math.round(d.progressPercent)))
      : null;
  const routeLabel = [d.pol, d.pod].filter(Boolean);
  const vesselLabel = [d.vessel, d.voyage].filter(Boolean).join(" ");
  const eventLabel = first?.latestActivity ?? null;
  const locationLabel = first?.lastLocation ?? null;

  return (
    <div className="assistant-card assistant-card--tracking">
      <div className="assistant-card__head">
        <Typography.Title level={5} className="assistant-card__title">
          {t("cards.tracking.title")}
        </Typography.Title>
        {status?.label ? (
          <Tag color={status.color} className="assistant-card__status-tag">
            {status.label}
          </Tag>
        ) : null}
      </div>

      {progress !== null ? (
        <div className="assistant-card__progress">
          <Progress
            percent={progress}
            size="small"
            showInfo
            aria-label={t("cards.tracking.progress", {
              defaultValue: "{{percent}}% progress",
              percent: progress,
            })}
          />
        </div>
      ) : null}

      <dl className="assistant-card__facts">
        <Fact label={t("cards.tracking.reference")}>
          {trackingNumber ?? "—"}
        </Fact>
        {d.bookingNo ? (
          <Fact label={t("cards.tracking.booking", { defaultValue: "Booking" })}>
            {d.bookingNo}
          </Fact>
        ) : null}
        {d.blNo ? (
          <Fact label={t("cards.tracking.bl", { defaultValue: "B/L" })}>
            {d.blNo}
          </Fact>
        ) : null}
        <Fact label={t("cards.tracking.route")}>
          {routeLabel.length === 2 ? (
            <span className="assistant-card__route">
              <span>{routeLabel[0]}</span>
              <AppIcon icon={Icons.arrowRight} size={12} />
              <span>{routeLabel[1]}</span>
            </span>
          ) : (
            routeLabel[0] ?? "—"
          )}
        </Fact>
        <Fact label={t("cards.tracking.vessel")}>{vesselLabel || "—"}</Fact>
        <Fact label={t("cards.tracking.lastEvent")}>{eventLabel ?? "—"}</Fact>
        {locationLabel ? (
          <Fact label={t("cards.tracking.location", { defaultValue: "Location" })}>
            {locationLabel}
          </Fact>
        ) : null}
      </dl>

      <div className="assistant-card__footer">
        <AppButton
          type="link"
          icon={<AppIcon icon={Icons.arrowRight} size={14} />}
          onClick={() => navigate({ to: "/app/tracking" })}
        >
          {t("cards.tracking.open")}
        </AppButton>
      </div>
    </div>
  );
}
