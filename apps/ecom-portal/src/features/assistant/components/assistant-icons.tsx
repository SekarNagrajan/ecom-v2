// Created by Claude — assistant icon set (chatbot ↔ shipping + AI)
/**
 * Assistant-specific filled SVG icons. Same contract as the Nav* icons in
 * nav-icons.tsx: 18×18 grid, `fill="currentColor"`, compatible with
 * AppIcon / LucideIcon props (size, color, className).
 *
 * Each icon shows the chatbot identity by default and morphs into an animated
 * shipping + AI glyph while its host is hovered, keyboard-focused, or flagged
 * active. A "host" is any <button>, <a>, [role=button] or `.ai-ico-host`
 * ancestor, so wrapping the icon in an AppButton needs no extra wiring.
 *
 *   <AppIcon icon={AssistantChatbotIcon} size={18} />
 *   <span className="ai-ico-host ai-ico-host--active"> … </span>  // forced on
 */
import type { LucideIcon, LucideProps } from "lucide-react";
import { createElement, forwardRef, useId } from "react";
import type { CSSProperties, ReactNode } from "react";

import {
  BOT_AVATAR_ICON,
  CHATBOT_ICON,
  SPARK_ROUTE_ICON,
} from "./assistant-icon-data";
import type { IconDef, IconNode } from "./assistant-icon-data";

function renderNode(node: IconNode, key: number, color: string): ReactNode {
  const common: Record<string, unknown> = { key, className: node.cls };
  if (node.vars) common.style = node.vars as CSSProperties;
  if (node.stroke) {
    common.fill = "none";
    common.stroke = color;
    common.strokeWidth = node.stroke.width;
    common.strokeLinecap = "round";
    if (node.stroke.dash) common.strokeDasharray = node.stroke.dash;
  } else {
    common.fill = color;
  }
  switch (node.t) {
    case "path":
      return createElement("path", {
        ...common,
        d: node.d,
        fillRule: node.evenodd ? "evenodd" : undefined,
        clipRule: node.evenodd ? "evenodd" : undefined,
      });
    case "circle":
      return createElement("circle", {
        ...common,
        cx: node.cx,
        cy: node.cy,
        r: node.r,
      });
    case "rect":
      return createElement("rect", {
        ...common,
        x: node.x,
        y: node.y,
        width: node.w,
        height: node.h,
        rx: node.rx,
      });
    case "g":
      return createElement(
        "g",
        { key, className: node.cls, style: node.vars as CSSProperties },
        node.children?.map((c, i) => renderNode(c, i, color)),
      );
  }
}

function createAssistantIcon(displayName: string, def: IconDef): LucideIcon {
  const Icon = forwardRef<SVGSVGElement, LucideProps & { active?: boolean }>(
    (
      {
        color = "currentColor",
        size = 18,
        strokeWidth: _strokeWidth,
        absoluteStrokeWidth: _absoluteStrokeWidth,
        className,
        active,
        ...rest
      },
      ref,
    ) => {
      // Unique clip id per instance (useId contains ":" which url() dislikes).
      const clipId = `ai-clip-${useId().replace(/:/g, "")}`;
      const clipped = (nodes: IconNode[]) =>
        nodes.map((node, i) =>
          node.cls === "ai-clip"
            ? createElement(
                "g",
                { key: i, clipPath: `url(#${clipId})` },
                node.children?.map((c, j) => renderNode(c, j, color)),
              )
            : renderNode(node, i, color),
        );

      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox={def.viewBox}
          fill="none"
          overflow="visible"
          className={["ai-ico", active ? "ai-ico--active" : "", className]
            .filter(Boolean)
            .join(" ")}
          aria-hidden={rest["aria-label"] ? undefined : true}
          {...rest}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width="18" height="18" />
            </clipPath>
          </defs>
          <g className="ai-ico__a">{clipped(def.a)}</g>
          <g className="ai-ico__b">{clipped(def.b)}</g>
        </svg>
      );
    },
  );
  Icon.displayName = displayName;
  return Icon as unknown as LucideIcon;
}

/** Launcher / header: chat bubble → container ship with AI sparkle. */
export const AssistantChatbotIcon = createAssistantIcon(
  "AssistantChatbotIcon",
  CHATBOT_ICON,
);

/** Chat screen avatar: fixed robot (blink + antenna twinkle, no morph). */
export const AssistantBotAvatarIcon = createAssistantIcon(
  "AssistantBotAvatarIcon",
  BOT_AVATAR_ICON,
);

/** Suggestions / "thinking": AI sparkles → route with a data packet. */
export const AssistantSparkRouteIcon = createAssistantIcon(
  "AssistantSparkRouteIcon",
  SPARK_ROUTE_ICON,
);

/* ---------------------------------------------------------------------- */
/* Styles                                                                  */
/* ---------------------------------------------------------------------- */

const HOST =
  ':is(button, a, [role="button"], .ai-ico-host)';
/** "On" = host hovered / focus-visible / forced active, or icon itself active. */
const ON = (sel: string) =>
  [
    `${HOST}:is(:hover, :focus-visible) .ai-ico ${sel}`,
    `.ai-ico-host--active .ai-ico ${sel}`,
    `.ai-ico--active ${sel}`,
  ].join(",\n      ");

export const ASSISTANT_ICON_CSS = `
      .ai-ico { overflow: visible; }
      .ai-ico__a,
      .ai-ico__b {
        transform-box: view-box;
        transform-origin: 9px 9px;
        transition: opacity 0.2s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ai-ico__a { opacity: 1; transform: scale(1) rotate(0deg); }
      .ai-ico__b { opacity: 0; transform: scale(0.72) translateY(2px); }
      ${ON(".ai-ico__a")} { opacity: 0; transform: scale(1.18) rotate(-8deg); }
      ${ON(".ai-ico__b")} { opacity: 1; transform: scale(1) translateY(0); }

      /* ---- default state: tiny idle life ---- */
      .ai-eye {
        transform-box: fill-box;
        transform-origin: center;
        animation: ai-blink 5.2s infinite;
      }
      .ai-twinkle {
        transform-box: fill-box;
        transform-origin: center;
        animation: ai-twinkle 3.2s ease-in-out infinite;
      }
      .ai-twinkle--late { animation-delay: 1.4s; }

      /* ---- hover state: shipping + AI ---- */
      ${ON(".ai-ship")} { animation: ai-bob 1.7s ease-in-out infinite; }
      .ai-ship { transform-box: view-box; transform-origin: 9px 14px; }
      ${ON(".ai-wave")} { animation: ai-wave 1.1s linear infinite; }
      ${ON(".ai-bit")} { animation: ai-bit 1.2s steps(1, end) infinite; animation-delay: calc(var(--ai-d, 0) * 0.28s); }
      .ai-bit { opacity: 0.25; }
      ${ON(".ai-scan")} { animation: ai-scan 1.8s ease-in-out infinite; animation-delay: calc(var(--ai-d, 0) * 0.22s); }
      ${ON(".ai-pin")} { animation: ai-pin 1.2s ease-in-out infinite; animation-delay: calc(var(--ai-d, 0) * 0.15s); }
      ${ON(".ai-core")} { animation: ai-core 1.2s ease-in-out infinite; }
      .ai-core { transform-box: fill-box; transform-origin: center; }
      ${ON(".ai-slide")} { animation: ai-slide 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
      ${ON(".ai-route")} { animation: ai-dash 0.9s linear infinite; }
      .ai-packet {
        offset-path: var(--ai-route);
        offset-rotate: 0deg;
        offset-distance: 0%;
      }
      ${ON(".ai-packet")} { animation: ai-travel 1.8s ease-in-out infinite; }
      ${ON(".ai-twinkle")} { animation-duration: 1.1s; }

      @keyframes ai-blink {
        0%, 92%, 100% { transform: scaleY(1); }
        95% { transform: scaleY(0.1); }
      }
      @keyframes ai-twinkle {
        0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
        50% { transform: scale(0.72) rotate(20deg); opacity: 0.7; }
      }
      @keyframes ai-bob {
        0%, 100% { transform: translateY(0) rotate(-1.5deg); }
        50% { transform: translateY(-0.5px) rotate(1.5deg); }
      }
      @keyframes ai-wave { from { transform: translateX(0); } to { transform: translateX(6.4px); } }
      @keyframes ai-bit {
        0%, 100% { opacity: 0.25; }
        50% { opacity: 1; }
      }
      @keyframes ai-scan {
        0%, 60%, 100% { opacity: 1; }
        30% { opacity: 0.3; }
      }
      @keyframes ai-pin {
        0%, 100% { opacity: 0.35; }
        50% { opacity: 1; }
      }
      @keyframes ai-core {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.6); opacity: 0.65; }
      }
      @keyframes ai-slide {
        from { transform: translateX(-4px); }
        to { transform: translateX(0); }
      }
      @keyframes ai-dash { to { stroke-dashoffset: -2.7; } }
      @keyframes ai-travel {
        0% { offset-distance: 0%; opacity: 0; transform: scale(0.6); }
        15% { opacity: 1; transform: scale(1); }
        85% { opacity: 1; transform: scale(1); }
        100% { offset-distance: 100%; opacity: 0; transform: scale(0.6); }
      }

      @media (prefers-reduced-motion: reduce) {
        .ai-eye, .ai-twinkle, .ai-ship, .ai-wave, .ai-bit, .ai-scan,
        .ai-pin, .ai-core, .ai-slide, .ai-route, .ai-packet { animation: none !important; }
        .ai-ico__a, .ai-ico__b { transition: opacity 0.01s; }
        .ai-bit { opacity: 1; }
        .ai-packet { offset-distance: 50%; }
      }
`;

/** Mount once (AssistantModuleStyles renders it) so every icon is animated. */
export function AssistantIconStyles() {
  return <style>{ASSISTANT_ICON_CSS}</style>;
}
