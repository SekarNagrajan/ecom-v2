// Modified by Sekar Nagarajan (2026-12-30 21:34)
// Modified by Sekar Nagarajan (2026-12-30 12:25)
// Modified by Sekar Nagarajan (2026-10-20 20:25)
// Modified by Sekar Nagarajan (2026-10-20 18:07)
import { theme } from "antd";

import { tokenMix } from "../../theme/utils/token-mix";
import { AssistantIconStyles } from "./assistant-icons";

export function AssistantModuleStyles() {
  const { token } = theme.useToken();
  const primaryTint8 = tokenMix(token.colorPrimary, 8);
  const primaryTint12 = tokenMix(token.colorPrimary, 12);
  const primaryTint22 = tokenMix(token.colorPrimary, 22);
  const primaryTint38 = tokenMix(token.colorPrimary, 38);
  const infoTint12 = tokenMix(token.colorInfo, 12);
  const infoTint28 = tokenMix(token.colorInfo, 28);

  return (
    <>
    <AssistantIconStyles />
    <style>{`
      /* ---------- Header launcher (legacy; unused when FAB is primary) ----------
         Primary color is the default icon tone; open state adds a primary tint
         background so the toggle still reads as active. */
      .assistant-launcher.ant-btn .app-icon {
        color: ${token.colorPrimary};
      }
      .assistant-launcher--active.ant-btn {
        background: ${primaryTint12};
      }

      /* ---------- Permanent floating launcher (FAB) ---------- */
      .assistant-fab {
        position: fixed;
        right: ${token.marginMD}px;
        
        bottom: calc(${token.marginXXL}px + env(safe-area-inset-bottom, 0px));
        z-index: ${token.zIndexPopupBase + 9};
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 46px;
        height: 46px;
        padding: 0;
        border: 0;
        border-radius: 30%;
        cursor: pointer;
        color: ${token.colorTextLightSolid};
        background: linear-gradient(145deg, ${token.colorPrimary} 0%, ${token.colorPrimaryActive} 100%);
        box-shadow: 0 8px 20px ${primaryTint22}, ${token.boxShadow};
        -webkit-tap-highlight-color: transparent;
        animation: assistant-fab-in 0.55s 0.15s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 0.2s ease;
      }
      .assistant-fab:hover { transform: translateY(-2px) scale(1.06); }
      .assistant-fab:active { transform: scale(0.94); }
      .assistant-fab:focus-visible {
        outline: 1.5px solid ${token.colorPrimary};
        outline-offset: 2px;
      }
      .assistant-fab .app-icon { color: inherit; }
      .assistant-fab__icon {
        position: absolute;
        inset: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: opacity 0.2s ease,
          transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .assistant-fab__icon--chat { opacity: 1; transform: rotate(0deg) scale(1); }
      .assistant-fab__icon--close { opacity: 0; transform: rotate(-90deg) scale(0.6); }
      .assistant-fab--open .assistant-fab__icon--chat {
        opacity: 0;
        transform: rotate(90deg) scale(0.6);
      }
      .assistant-fab--open .assistant-fab__icon--close {
        opacity: 1;
        transform: rotate(0deg) scale(1);
      }
      /* Attention ring: three soft pulses after mount, never while open. */
      .assistant-fab__ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        pointer-events: none;
        animation: assistant-fab-ring 2.2s 1.2s ease-out 3 both;
      }
      .assistant-fab--open .assistant-fab__ring { animation: none; opacity: 0; }
      @keyframes assistant-fab-in {
        from { opacity: 0; transform: translateY(16px) scale(0.4); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes assistant-fab-ring {
        0% { box-shadow: 0 0 0 0 ${primaryTint22}; opacity: 1; }
        70% { box-shadow: 0 0 0 8px transparent; opacity: 1; }
        100% { box-shadow: 0 0 0 0 transparent; opacity: 0; }
      }

      /* Header clearance for sidebar dock (matches .app-layout-header). */
      :root {
        --app-header-offset: 64px;
      }

      /* ---------- Assistant window shells (floating / sidebar) ---------- */
      .assistant-window {
        position: fixed;
        z-index: ${token.zIndexPopupBase + 10};
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow: hidden;
        background: ${token.colorBgContainer};
        border: 1px solid ${token.colorBorderSecondary};
        box-shadow: ${token.boxShadow};
        letter-spacing: var(--app-letter-spacing, 0em);
        animation: assistant-window-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
        transition:
          top 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          right 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          bottom 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          left 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          width 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          height 0.32s cubic-bezier(0.22, 1, 0.36, 1),
          border-radius 0.28s ease;
      }

      /* Floating card — above FAB, bottom-right */
      .assistant-window--floating {
        top: auto;
        left: auto;
        right: ${token.marginLG}px;
        bottom: calc(${token.marginLG + 56 + token.marginSM}px + env(safe-area-inset-bottom, 0px));
        width: min(520px, calc(100vw - ${token.marginLG * 2}px));
        height: min(720px, calc(100vh - 164px));
        height: min(720px, calc(100dvh - 164px));
        border-radius: ${token.borderRadiusLG + 4}px;
        transform-origin: bottom right;
      }

      /* Sidebar — docks below topbar, not full-bleed over header */
      .assistant-window--sidebar {
        top: var(--app-header-offset, 64px);
        right: 0;
        bottom: 0;
        left: auto;
        width: min(440px, 100vw);
        height: auto;
        border-radius: 0;
        border-top: none;
        border-right: none;
        border-bottom: none;
        transform-origin: top right;
        z-index: ${token.zIndexPopupBase + 10};
      }

      .assistant-fab--hidden {
        opacity: 0;
        pointer-events: none;
        transform: scale(0.6);
      }

      .assistant-display-mode-menu__row,
      .assistant-mode-menu__row {
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: ${token.marginMD}px;
        width: 100%;
        min-width: 160px;
        white-space: nowrap;
      }
      .assistant-mode-menu .ant-dropdown-menu-item-icon {
        display: inline-flex;
        align-items: center;
      }
      .assistant-window__header {
        flex: none;
        display: flex;
        align-items: center;
        padding: ${token.paddingSM}px ${token.paddingMD}px;
        border-bottom: 1px solid ${token.colorBorderSecondary};
        background: ${token.colorBgContainer};
      }
      .assistant-window__header .assistant-panel-header { flex: 1; min-width: 0; }
      .assistant-window__body {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0;
        background:
          linear-gradient(
            180deg,
            ${primaryTint12} 0%,
            ${primaryTint8} 42%,
            ${token.colorBgContainer} 100%
          );
      }
      .assistant-window__footer {
        flex: none;
        padding: ${token.paddingSM}px ${token.paddingMD}px ${token.paddingMD}px;
        border-top: 1px solid ${token.colorBorderSecondary};
        background: ${token.colorBgContainer};
      }
      .assistant-panel-header {
        display: flex;
        align-items: center;
        gap: ${token.marginSM}px;
        min-width: 0;
        width: 100%;
      }
      .assistant-panel-header__icon {
        flex: none;
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: ${token.controlHeightLG}px;
        height: ${token.controlHeightLG}px;
        border-radius: 50%;
        background: ${primaryTint12};
        border: 1px solid ${primaryTint22};
        color: ${token.colorPrimary};
      }
      .assistant-panel-header__icon .app-icon {
        color: inherit;
        display: inline-flex;
      }
      .assistant-panel-header__dot {
        position: absolute;
        right: -1px;
        bottom: -1px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: ${token.colorSuccess};
        border: 2px solid ${token.colorBgContainer};
      }
      .assistant-panel-header__status.ant-typography {
        display: inline-flex;
        align-items: center;
        font-size: ${token.fontSizeSM}px;
        line-height: 1.2;
      }
      .assistant-panel-header__copy {
        min-width: 0;
        flex: 1 1 auto;
        overflow: hidden;
      }
      .assistant-panel-header__title.ant-typography {
        margin: 0 !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .assistant-panel-header__acting {
        display: block;
        color: ${token.colorWarning};
        font-size: ${token.fontSizeSM}px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .assistant-panel-header__extra {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        flex: none;
        gap: ${token.marginXXS}px;
        flex: none;
        flex-wrap: nowrap;
        justify-content: flex-end;
      }
      .assistant-sql-code {
        margin: 0 0 ${token.marginXS}px;
        padding: ${token.paddingXS}px ${token.paddingSM}px;
        border-radius: ${token.borderRadius}px;
        background: ${token.colorFillTertiary};
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
        white-space: pre-wrap;
        word-break: break-word;
        max-height: 120px;
        overflow: auto;
      }
      .assistant-card--automation .assistant-card__body,
      .assistant-card--sql .assistant-card__body {
        margin-bottom: ${token.marginXS}px;
      }

      /* ---------- Message list ---------- */
      .assistant-messages-shell {
        position: relative;
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        background: transparent;
      }
      .assistant-scroll-bottom.ant-btn {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: ${token.marginSM}px;
        z-index: 2;
        background: ${token.colorBgElevated};
        border: 1px solid ${token.colorBorderSecondary};
        box-shadow: ${token.boxShadowSecondary};
        color: ${token.colorPrimary};
      }
      .assistant-scroll-bottom.ant-btn:hover {
        border-color: ${token.colorPrimary};
        background: ${primaryTint8};
      }
      .assistant-messages {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: ${token.marginMD}px;
        padding: ${token.paddingMD}px;
        scroll-behavior: smooth;
      }
      .assistant-row {
        display: grid;
        grid-template-columns: ${token.controlHeightSM}px minmax(0, 1fr);
        gap: ${token.marginSM}px;
        align-items: flex-start;
        width: 100%;
        max-width: 100%;
      }
      /* Status / typing row: vertically center avatar with the chip. */
      .assistant-row--status {
        align-items: center;
      }
      .assistant-row--user {
        display: flex;
        justify-content: flex-end;
        align-items: flex-end;
        grid-template-columns: none;
      }
      /* Assistant content is a full-width column beside the avatar, boxed with
         a border + tinted background so each response reads as one unit. */
      .assistant-content {
        flex: 1;
        min-width: 0;
        max-width: 100%;
        display: flex;
        flex-direction: column;
        color: ${token.colorText};
        font-size: ${token.fontSize}px;
        line-height: ${token.lineHeight};
        letter-spacing: var(--app-letter-spacing, 0em);
        overflow-wrap: break-word;
        border: 1px solid ${token.colorBorderSecondary};
        background: ${token.colorBgElevated};
        border-radius: ${token.borderRadiusLG}px;
        padding: ${token.paddingSM}px ${token.padding}px;
      }
      .assistant-block + .assistant-block { margin-top: ${token.marginSM}px; }
      /* Card first, then summary text — slightly tighter under structured results. */
      .assistant-block--card + .assistant-block--text {
        margin-top: ${token.marginXS}px;
      }
      .assistant-block--card + .assistant-block--note {
        margin-top: ${token.marginSM}px;
      }
      /* Caption under a result card — soft panel, clear line breaks. */
      .assistant-block--note {
        padding: ${token.paddingSM}px ${token.padding}px;
        border-radius: ${token.borderRadiusLG}px;
        border: 1px solid ${token.colorBorderSecondary};
        background: ${token.colorFillAlter};
      }
      /* Blocks own their spacing — neutralise the inner components' margins. */
      .assistant-block > .assistant-md > :first-child { margin-top: 0; }
      .assistant-block > .assistant-md > :last-child { margin-bottom: 0; }
      .assistant-block > .assistant-card { margin-top: 0; width: 100%; }
      .assistant-block > .assistant-tool-row { margin-bottom: 0; }
      .assistant-content--error {
        border: 1px solid ${token.colorErrorBorder};
        background: ${token.colorErrorBg};
        border-radius: ${token.borderRadiusLG}px;
        padding: ${token.paddingSM}px ${token.padding}px;
      }
      /* Time + action cluster under content; wraps cleanly in floating/sidebar. */
      .assistant-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: ${token.marginXXS}px ${token.marginSM}px;
        margin-top: ${token.marginXS}px;
        width: 100%;
        min-width: 0;
      }
      .assistant-meta > .assistant-time {
        flex: none;
        align-self: center;
      }
      .assistant-avatar {
        flex: none;
        width: ${token.controlHeightSM}px;
        height: ${token.controlHeightSM}px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: ${primaryTint12};
        border: 1px solid ${primaryTint22};
        color: ${token.colorPrimary};
        /* Keep overflow visible so the antenna/twinkle is not clipped. */
        overflow: visible;
      }
      .assistant-avatar .app-icon {
        color: inherit;
        display: inline-flex;
      }
      .assistant-bubble-stack {
        display: flex;
        flex-direction: column;
        gap: ${token.marginXXS}px;
        max-width: min(92%, 420px);
        width: auto;
        min-width: 0;
      }
      .assistant-bubble-stack--user {
        align-items: flex-end;
        max-width: min(100%, 420px);
      }
      .assistant-bubble-stack .assistant-bubble { max-width: 100%; }
      .assistant-time {
        color: ${token.colorTextQuaternary};
        font-size: ${token.fontSizeSM - 1}px;
        padding: 0 ${token.paddingXXS}px;
      }

      /* ---------- Bubbles (user messages; assistant uses .assistant-content) ---------- */
      .assistant-bubble {
        max-width: 100%;
        min-width: 0;
        padding: ${token.paddingSM}px ${token.padding}px;
        border-radius: ${token.borderRadiusLG}px;
        font-size: ${token.fontSize}px;
        line-height: ${token.lineHeight};
        letter-spacing: var(--app-letter-spacing, 0em);
        overflow-wrap: break-word;
      }
      .assistant-bubble--user {
        background: ${token.colorPrimary};
        color: ${token.colorTextLightSolid};
        border-bottom-right-radius: ${token.borderRadiusXS}px;
        white-space: pre-wrap;
      }
      .assistant-bubble--user-edit {
        display: flex;
        flex-direction: column;
        gap: ${token.marginXS}px;
        width: 100%;
        min-width: min(280px, 100%);
        padding: ${token.paddingSM}px;
        background: ${token.colorBgContainer};
        border: 1px solid ${token.colorBorderSecondary};
        border-radius: ${token.borderRadiusLG}px;
        border-bottom-right-radius: ${token.borderRadiusXS}px;
        color: ${token.colorText};
      }
      .assistant-user-edit__input,
      .assistant-user-edit__input.ant-input,
      .assistant-bubble--user-edit textarea.ant-input {
        width: 100%;
        resize: none;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
      }
      .assistant-user-edit__actions {
        display: flex;
        justify-content: flex-end;
        gap: ${token.marginXXS}px;
      }
      .assistant-meta--user {
        justify-content: flex-end;
        width: 100%;
      }
      .assistant-user-edit-btn.ant-btn {
        flex: none;
        color: ${token.colorTextTertiary};
      }
      .assistant-bubble--error {
        border-color: ${token.colorErrorBorder};
        background: ${token.colorErrorBg};
      }
      .assistant-bubble__stopped {
        color: ${token.colorTextTertiary};
        font-size: ${token.fontSizeSM}px;
        font-style: italic;
      }
      .assistant-caret::after {
        content: "";
        display: inline-block;
        width: 2px;
        height: 1em;
        margin-left: 2px;
        vertical-align: text-bottom;
        background: ${token.colorPrimary};
        animation: assistant-blink 1s steps(2) infinite;
      }

      /* ---------- Markdown ---------- */
      .assistant-md > :first-child { margin-top: 0; }
      .assistant-md > :last-child { margin-bottom: 0; }
      .assistant-md p { margin: 0 0 ${token.marginXS}px; }
      .assistant-md--note {
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
        line-height: 1.55;
      }
      .assistant-md--note p {
        margin: 0 0 ${token.marginSM}px;
      }
      .assistant-md--note p:last-child {
        margin-bottom: 0;
      }
      .assistant-md--note strong {
        color: ${token.colorText};
        font-weight: ${token.fontWeightStrong};
      }
      /* Headings scaled for a narrow chat panel — never larger than fontSizeLG. */
      .assistant-md h1,
      .assistant-md h2,
      .assistant-md h3,
      .assistant-md h4 {
        margin: ${token.marginSM}px 0 ${token.marginXS}px;
        font-weight: ${token.fontWeightStrong};
        line-height: 1.4;
      }
      .assistant-md h1 { font-size: ${token.fontSizeLG}px; }
      .assistant-md h2 { font-size: ${token.fontSizeLG}px; }
      .assistant-md h3 { font-size: ${token.fontSize}px; }
      .assistant-md h4 { font-size: ${token.fontSize}px; color: ${token.colorTextSecondary}; }
      .assistant-md ul,
      .assistant-md ol {
        margin: 0 0 ${token.marginXS}px;
        padding-left: ${token.paddingLG}px;
      }
      /* Nested lists tighten up and keep ordered numbering aligned. */
      .assistant-md li { margin: 0 0 ${token.marginXXS}px; }
      .assistant-md li > ul,
      .assistant-md li > ol { margin: ${token.marginXXS}px 0 0; }
      .assistant-md ol { list-style-position: outside; }
      .assistant-md blockquote {
        margin: 0 0 ${token.marginXS}px;
        padding: ${token.paddingXXS}px ${token.paddingSM}px;
        border-left: 3px solid ${token.colorBorder};
        color: ${token.colorTextSecondary};
      }
      .assistant-md hr {
        margin: ${token.marginSM}px 0;
        border: none;
        border-top: 1px solid ${token.colorBorderSecondary};
      }
      .assistant-md a { color: ${token.colorLink}; }
      .assistant-md a:hover { color: ${token.colorLinkHover}; }
      .assistant-md code {
        padding: 0 ${token.paddingXXS}px;
        border-radius: ${token.borderRadiusSM}px;
        background: ${token.colorFillTertiary};
        font-family: ${token.fontFamilyCode};
        font-size: ${token.fontSizeSM}px;
        /* Keep identifiers (e.g. BKON260016) intact rather than breaking mid-word. */
        overflow-wrap: normal;
        word-break: keep-all;
      }
      .assistant-md pre {
        margin: 0 0 ${token.marginXS}px;
        padding: ${token.paddingSM}px;
        border-radius: ${token.borderRadius}px;
        background: ${token.colorFillTertiary};
        overflow-x: auto;
      }
      .assistant-md pre code {
        padding: 0;
        background: transparent;
        white-space: pre;
        word-break: normal;
      }
      /* Wide tables scroll horizontally inside the message. */
      .assistant-md__table-wrap {
        margin: ${token.marginXS}px 0;
        overflow-x: auto;
        max-width: 100%;
      }
      .assistant-md__table-wrap table {
        width: max-content;
        min-width: 100%;
        border-collapse: collapse;
        margin: 0;
        font-size: ${token.fontSizeSM}px;
      }
      .assistant-md th,
      .assistant-md td {
        border: 1px solid ${token.colorBorderSecondary};
        padding: ${token.paddingXXS}px ${token.paddingXS}px;
        text-align: left;
        /* IDs and codes stay on one line; the last column may wrap. */
        overflow-wrap: normal;
        white-space: nowrap;
      }
      .assistant-md th:last-child,
      .assistant-md td:last-child { white-space: normal; }
      .assistant-md th {
        background: ${token.colorFillQuaternary};
        font-weight: ${token.fontWeightStrong};
      }

      /* ---------- Actions, tools, citations ---------- */
      .assistant-actions-wrap {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: ${token.marginXS}px;
        flex: 1 1 12rem;
        min-width: 0;
        max-width: 100%;
      }
      .assistant-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 2px;
        align-items: center;
        opacity: 0.85;
        max-width: 100%;
      }
      .assistant-actions--user {
        flex: none;
        justify-content: flex-end;
        opacity: 1;
      }
      .assistant-actions .ant-btn {
        flex: none;
        color: ${token.colorTextSecondary};
      }
      .assistant-actions .assistant-actions__on .app-icon {
        color: ${token.colorPrimary};
      }
      .assistant-actions .assistant-actions__filled .app-icon {
        color: ${token.colorPrimary};
      }
      .assistant-actions .assistant-actions__filled .app-icon svg {
        fill: ${token.colorPrimary};
        stroke: ${token.colorPrimary};
      }
      .assistant-actions .assistant-actions__copied .app-icon {
        color: ${token.colorSuccess};
        transition: color 0.2s ease, transform 0.2s ease;
        transform: scale(1.08);
      }
      .assistant-actions .ant-btn .app-icon {
        transition: color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;
      }
      .assistant-feedback-inline {
        box-sizing: border-box;
        width: 100%;
        max-width: 100%;
        padding: ${token.paddingSM}px;
        border: 1px solid ${token.colorBorderSecondary};
        border-radius: ${token.borderRadiusLG}px;
        background: ${token.colorBgContainer};
        display: flex;
        flex-direction: column;
        gap: ${token.marginXS}px;
      }
      .assistant-feedback-inline__title {
        font-size: ${token.fontSizeSM}px;
        font-weight: ${token.fontWeightStrong};
        color: ${token.colorText};
      }
      .assistant-feedback-inline__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: ${token.marginXXS}px;
      }
      .assistant-tool-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: ${token.marginXS}px;
        width: 100%;
        max-width: 100%;
        padding: ${token.paddingXS}px ${token.paddingSM}px;
        border-radius: ${token.borderRadiusLG}px;
        border: 1px solid ${token.colorBorderSecondary};
        background: ${token.colorBgLayout};
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
        margin-bottom: ${token.marginXS}px;
      }
      .assistant-tool-row--running {
        border-color: ${primaryTint22};
        background: ${primaryTint8};
        color: ${token.colorText};
      }
      .assistant-tool-row--done {
        border-color: ${token.colorSuccessBorder};
        background: ${token.colorSuccessBg};
        color: ${token.colorSuccessText};
      }
      .assistant-tool-row--failed {
        border-color: ${token.colorWarningBorder};
        background: ${token.colorWarningBg};
        color: ${token.colorWarningText};
      }
      .assistant-tool-row__label {
        flex: 1;
        min-width: 0;
        line-height: 1.3;
      }
      .assistant-tool-row__spinner {
        flex: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid ${primaryTint22};
        border-top-color: ${token.colorPrimary};
        animation: assistant-spin 0.7s linear infinite;
      }
      .assistant-tool-row__track {
        flex: 1 1 100%;
        height: 3px;
        border-radius: ${token.borderRadiusSM}px;
        background: ${token.colorFillSecondary};
        overflow: hidden;
      }
      .assistant-tool-row__bar {
        display: block;
        width: 40%;
        height: 100%;
        border-radius: inherit;
        background: ${token.colorPrimary};
        animation: assistant-indeterminate 1.1s ease-in-out infinite;
      }
      .assistant-tool-group {
        margin-bottom: ${token.marginXS}px;
      }
      .assistant-tool-group__toggle {
        display: inline-flex;
        align-items: center;
        gap: ${token.marginXS}px;
        max-width: 100%;
        padding: ${token.paddingXXS}px ${token.paddingSM}px;
        border-radius: ${token.borderRadiusLG}px;
        border: 1px solid ${token.colorSuccessBorder};
        background: ${token.colorSuccessBg};
        color: ${token.colorSuccessText};
        font-size: ${token.fontSizeSM}px;
        line-height: 1.3;
        cursor: pointer;
      }
      .assistant-tool-group__toggle:hover {
        border-color: ${token.colorSuccess};
      }
      .assistant-tool-group__toggle:focus-visible {
        outline: 2px solid ${token.colorPrimary};
        outline-offset: 1px;
      }
      .assistant-tool-group__summary {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .assistant-tool-group__list {
        display: flex;
        flex-direction: column;
        gap: ${token.marginXXS}px;
        margin-top: ${token.marginXS}px;
      }
      .assistant-citations {
        display: flex;
        flex-wrap: wrap;
        gap: ${token.marginXXS}px;
        margin-top: ${token.marginXS}px;
      }
      .assistant-citation {
        display: inline-flex;
        align-items: center;
        gap: ${token.marginXXS}px;
        padding: 0 ${token.paddingXS}px;
        height: ${token.controlHeightSM}px;
        border: 1px solid ${token.colorBorder};
        border-radius: ${token.borderRadiusSM}px;
        color: ${token.colorPrimary};
        background: ${token.colorBgContainer};
        font-size: ${token.fontSizeSM}px;
        cursor: pointer;
      }
      .assistant-citation:hover {
        border-color: ${token.colorPrimary};
        background: ${primaryTint8};
      }
      .assistant-citation:focus-visible {
        outline: 2px solid ${token.colorPrimary};
        outline-offset: 1px;
      }

      /* ---------- Result cards ---------- */
      .assistant-card {
        margin-top: ${token.marginXS}px;
        padding: ${token.paddingSM}px ${token.padding}px;
        border: 1px solid ${token.colorBorderSecondary};
        border-radius: ${token.borderRadiusLG}px;
        background: ${token.colorBgContainer};
      }
      .assistant-card--tracking {
        padding: ${token.padding}px;
        display: flex;
        flex-direction: column;
        gap: ${token.marginSM}px;
      }
      .assistant-card--tracking .assistant-card__head {
        margin-bottom: 0;
      }
      .assistant-card--tracking .assistant-card__footer {
        margin-top: 0;
        padding-top: ${token.paddingXS}px;
        border-top: 1px solid ${token.colorBorderSecondary};
      }
      .assistant-card__status-tag.ant-tag {
        margin-inline-end: 0;
        max-width: 60%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .assistant-card__progress .ant-progress {
        margin-bottom: 0;
        line-height: 1;
      }
      .assistant-card__progress .ant-progress-text {
        font-size: ${token.fontSizeSM}px;
        color: ${token.colorTextSecondary};
      }
      .assistant-card__facts {
        display: grid;
        grid-template-columns: minmax(5.5rem, 32%) 1fr;
        column-gap: ${token.marginSM}px;
        row-gap: ${token.marginXS}px;
        margin: 0;
      }
      .assistant-card__fact {
        display: contents;
      }
      .assistant-card__fact-label {
        margin: 0;
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
        line-height: 1.45;
        align-self: start;
      }
      .assistant-card__fact-value {
        margin: 0;
        color: ${token.colorText};
        font-size: ${token.fontSizeSM}px;
        font-weight: ${token.fontWeightStrong};
        line-height: 1.45;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .assistant-card__route {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: ${token.marginXXS}px;
      }
      .assistant-card__route .app-icon {
        color: ${token.colorTextTertiary};
        flex: none;
      }
      .assistant-card__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${token.marginXS}px;
        margin-bottom: ${token.marginXS}px;
      }
      .assistant-card__title.ant-typography {
        margin: 0 !important;
        font-size: ${token.fontSize}px;
      }
      .assistant-card__meta {
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
      }
      .assistant-card__body {
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
      }
      .assistant-card__footer,
      .assistant-card__actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: ${token.marginXS}px;
        margin-top: ${token.marginSM}px;
      }
      /* Long Malay/Spanish labels wrap instead of overflowing the card. */
      .assistant-card__footer .ant-btn,
      .assistant-card__actions .ant-btn {
        max-width: 100%;
        height: auto;
        min-height: ${token.controlHeightSM}px;
        white-space: normal;
        text-align: center;
      }
      .assistant-card__footer .ant-btn > span,
      .assistant-card__actions .ant-btn > span {
        overflow-wrap: break-word;
      }
      .assistant-card--prefill {
        border-color: ${primaryTint22};
        background: ${primaryTint8};
      }
      .assistant-card--error {
        border-color: ${token.colorWarningBorder};
        background: ${token.colorWarningBg};
      }
      .assistant-card--error .assistant-card__title.ant-typography {
        color: ${token.colorWarningText};
      }
      .assistant-card .ant-descriptions-item-label {
        color: ${token.colorTextSecondary};
      }
      .assistant-card__sailing-row {
        display: flex;
        flex-direction: column;
        gap: ${token.marginXXS}px;
        padding: ${token.paddingXS}px 0;
        border-bottom: 1px solid ${token.colorBorderSecondary};
      }
      .assistant-card__sailing-row:last-child { border-bottom: none; }

      /* ---------- Welcome: hero + compact horizontal chips ---------- */
      .assistant-welcome {
        display: flex;
        flex-direction: column;
        justify-content: center;
        flex: 1;
        gap: ${token.marginMD}px;
        padding: ${token.paddingLG}px ${token.paddingMD}px;
        min-height: 100%;
        overflow-y: auto;
        background: transparent;
      }
      .assistant-welcome__hero {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: ${token.marginSM}px;
        text-align: center;
        animation: assistant-welcome-in 0.35s 0.04s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .assistant-welcome__avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: ${token.controlHeightLG + 16}px;
        height: ${token.controlHeightLG + 16}px;
        border-radius: 50%;
        background: ${primaryTint12};
        border: 1px solid ${primaryTint22};
        color: ${token.colorPrimary};
        overflow: visible;
        animation: assistant-avatar-pulse 2.8s ease-in-out infinite;
      }
      .assistant-welcome__avatar .app-icon {
        color: inherit;
        display: inline-flex;
      }
      .assistant-welcome__title.ant-typography { margin: 0 !important; }
      .assistant-welcome__body {
        margin: 0;
        color: ${token.colorTextSecondary};
        font-size: ${token.fontSizeSM}px;
        line-height: ${token.lineHeight};
        text-align: center;
        max-width: 320px;
      }
      .assistant-welcome__prompts {
        position: relative;
        flex: none;
        width: 100%;
        margin: 0 0 ${token.marginXS}px;
        padding: ${token.paddingSM}px ${token.paddingLG + 4}px ${token.paddingSM}px ${token.paddingSM}px;
        border: 1px solid ${token.colorBorderSecondary};
        border-radius: ${token.borderRadiusLG + 2}px;
        background: ${token.colorBgContainer};
        animation: assistant-welcome-in 0.35s 0.1s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .assistant-welcome__prompts-dismiss.ant-btn {
        position: absolute;
        top: 4px;
        right: 4px;
        z-index: 1;
        width: ${token.controlHeightSM}px;
        height: ${token.controlHeightSM}px;
        min-width: ${token.controlHeightSM}px;
        padding: 0;
        color: ${token.colorTextTertiary};
      }
      .assistant-welcome__chips {
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        align-items: center;
        gap: ${token.marginXS}px;
        width: 100%;
        overflow-x: auto;
        padding-bottom: 2px;
        scrollbar-width: thin;
      }
      .assistant-welcome__chip {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        max-width: 200px;
        padding: 6px 12px;
        border: 1px solid ${token.colorBorderSecondary};
        border-radius: ${token.borderRadiusLG}px;
        background: ${token.colorBgContainer};
        color: ${token.colorText};
        cursor: pointer;
        font: inherit;
        font-size: ${token.fontSizeSM}px;
        line-height: 1.3;
        letter-spacing: var(--app-letter-spacing, 0em);
        animation: assistant-welcome-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .assistant-welcome__chip:nth-child(1) { animation-delay: 0.12s; }
      .assistant-welcome__chip:nth-child(2) { animation-delay: 0.17s; }
      .assistant-welcome__chip:nth-child(3) { animation-delay: 0.22s; }
      .assistant-welcome__chip:nth-child(4) { animation-delay: 0.27s; }
      .assistant-welcome__chip:hover,
      .assistant-welcome__chip:focus-visible {
        border-color: ${token.colorPrimary};
        background: ${primaryTint8};
        outline: none;
      }
      .assistant-welcome__chip-icon {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: ${token.colorPrimary};
      }
      .assistant-welcome__chip-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
      }
      /* ---------- Thinking / status chip ---------- */
      .assistant-status-chip {
        display: inline-flex;
        align-items: center;
        gap: ${token.marginXS}px;
        max-width: min(100%, 280px);
        min-height: ${token.controlHeight}px;
        padding: ${token.paddingXXS + 2}px ${token.paddingSM}px;
        border-radius: ${token.borderRadiusLG}px;
        border: 1px solid ${primaryTint22};
        background: ${primaryTint8};
        color: ${token.colorText};
        animation: assistant-status-in 0.22s ease-out;
      }
      .assistant-status-chip--cold {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        grid-template-rows: auto auto;
        align-items: center;
        column-gap: ${token.marginSM}px;
        row-gap: ${token.marginXS}px;
        max-width: min(100%, 320px);
        padding: ${token.paddingSM}px ${token.padding}px;
        border-radius: ${token.borderRadiusLG}px;
        box-shadow: ${token.boxShadowTertiary};
      }
      .assistant-status-chip__spinner {
        grid-row: 1;
        grid-column: 1;
        flex: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid ${primaryTint22};
        border-top-color: ${token.colorPrimary};
        animation: assistant-spin 0.8s linear infinite;
      }
      .assistant-status-chip__stack {
        grid-row: 1;
        grid-column: 2;
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .assistant-status-chip__title {
        font-size: ${token.fontSize}px;
        font-weight: ${token.fontWeightStrong};
        color: ${token.colorPrimary};
        letter-spacing: var(--app-letter-spacing, 0em);
        line-height: ${token.lineHeight};
      }
      .assistant-status-chip__hint {
        font-size: ${token.fontSizeSM}px;
        color: ${token.colorTextSecondary};
        line-height: ${token.lineHeightSM};
      }
      .assistant-status-chip__bar {
        grid-row: 2;
        grid-column: 1 / -1;
        position: relative;
        height: 3px;
        border-radius: ${token.borderRadiusSM}px;
        background: ${primaryTint12};
        overflow: hidden;
      }
      .assistant-status-chip__bar-fill {
        position: absolute;
        inset: 0 auto 0 0;
        width: 42%;
        border-radius: inherit;
        background: ${token.colorPrimary};
        animation: assistant-indeterminate 1.4s ease-in-out infinite;
      }
      .assistant-status-chip__copy {
        display: inline-flex;
        align-items: center;
        gap: ${token.marginXS}px;
        min-width: 0;
      }
      .assistant-status-chip__label {
        font-size: ${token.fontSizeSM}px;
        font-weight: ${token.fontWeightStrong};
        color: ${token.colorPrimary};
        letter-spacing: var(--app-letter-spacing, 0em);
        white-space: nowrap;
        animation: assistant-label-fade 0.35s ease;
      }
      .assistant-status-chip__dots {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
      .assistant-status-chip__dots span {
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: ${token.colorPrimary};
        opacity: 0.45;
        animation: assistant-bounce 1.15s infinite ease-in-out;
      }
      .assistant-status-chip__dots span:nth-child(2) { animation-delay: 0.14s; }
      .assistant-status-chip__dots span:nth-child(3) { animation-delay: 0.28s; }

      /* ---------- Composer: CRM/Cursor card — textarea top, toolbar bottom ---------- */
      @property --assistant-composer-angle {
        syntax: "<angle>";
        inherits: false;
        initial-value: 0deg;
      }
      .assistant-composer-shell {
        display: flex;
        flex-direction: column;
        gap: ${token.marginXXS}px;
      }
      .assistant-composer {
        --assistant-composer-angle: 0deg;
        display: flex;
        flex-direction: column;
        gap: ${token.marginXS}px;
        padding: ${token.paddingSM}px ${token.padding}px;
        border: 2px solid transparent;
        border-radius: ${token.borderRadiusLG}px;
        background:
          linear-gradient(${token.colorBgContainer}, ${token.colorBgContainer}) padding-box,
          conic-gradient(
            from var(--assistant-composer-angle),
            ${primaryTint12} 0%,
            ${primaryTint38} 18%,
            ${infoTint28} 36%,
            ${primaryTint22} 55%,
            ${primaryTint38} 72%,
            ${primaryTint12} 88%,
            ${primaryTint12} 100%
          ) border-box;
        animation: assistant-composer-border 4.5s linear infinite;
      }
      .assistant-composer:focus-within {
        background:
          linear-gradient(${token.colorBgContainer}, ${token.colorBgContainer}) padding-box,
          conic-gradient(
            from var(--assistant-composer-angle),
            ${primaryTint22} 0%,
            ${token.colorPrimary} 22%,
            ${infoTint28} 44%,
            ${primaryTint38} 66%,
            ${primaryTint12} 88%,
            ${primaryTint22} 100%
          ) border-box;
        box-shadow: 0 0 0 2px ${primaryTint12};
        animation-duration: 2s;
      }
      .assistant-composer__input,
      .assistant-composer__input.ant-input,
      .assistant-composer textarea.ant-input {
        width: 100%;
        resize: none;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
        padding: 0 !important;
      }
      .assistant-composer__input.ant-input:hover,
      .assistant-composer__input.ant-input:focus,
      .assistant-composer__input.ant-input-focused,
      .assistant-composer textarea.ant-input:hover,
      .assistant-composer textarea.ant-input:focus,
      .assistant-composer textarea.ant-input-focused {
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
        background: transparent !important;
      }
      .assistant-composer__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${token.marginXS}px;
        min-width: 0;
      }
      .assistant-composer__footer-start {
        display: flex;
        align-items: center;
        gap: ${token.marginXXS}px;
        min-width: 0;
        overflow: hidden;
      }
      .assistant-composer__actions {
        display: flex;
        flex: none;
        align-items: center;
        gap: ${token.marginXXS}px;
      }
      .assistant-composer__actions .ant-btn {
        color: ${token.colorTextSecondary};
      }
      .assistant-composer__send.ant-btn {
        flex: none;
        width: ${token.controlHeight - 4}px;
        height: ${token.controlHeight - 4}px;
        min-width: ${token.controlHeight - 4}px;
      }
      .assistant-composer__send.ant-btn-primary {
        color: ${token.colorTextLightSolid};
      }
      .assistant-composer__meta {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: ${token.marginXXS}px;
        color: ${token.colorTextTertiary};
      }
      .assistant-composer__hint {
        color: ${token.colorTextTertiary};
        font-size: ${token.fontSizeSM}px;
        text-align: center;
      }
      .assistant-composer__count {
        color: ${token.colorWarningText};
        font-size: ${token.fontSizeSM}px;
        font-variant-numeric: tabular-nums;
      }

      /* ---------- Floating / sidebar action alignment ---------- */
      .assistant-window--floating .assistant-feedback-inline {
        max-width: min(360px, 100%);
      }
      .assistant-window--sidebar .assistant-messages {
        padding: ${token.paddingSM}px;
        gap: ${token.marginSM}px;
      }
      .assistant-window--sidebar .assistant-bubble-stack,
      .assistant-window--sidebar .assistant-bubble-stack--user {
        max-width: 100%;
      }
      .assistant-window--sidebar .assistant-content {
        padding: ${token.paddingSM}px;
      }
      .assistant-window--sidebar .assistant-panel-header__extra {
        gap: 0;
        max-width: min(52%, 220px);
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: thin;
        -webkit-overflow-scrolling: touch;
      }
      .assistant-window--sidebar .assistant-panel-header__extra .ant-btn {
        width: ${token.controlHeightSM + 4}px;
        height: ${token.controlHeightSM + 4}px;
        min-width: ${token.controlHeightSM + 4}px;
        padding: 0;
      }
      .assistant-window--sidebar .assistant-welcome__prompts,
      .assistant-window--sidebar .assistant-feedback-inline {
        max-width: 100%;
      }
      .assistant-window--sidebar .assistant-history-search-row:has(.assistant-history-toolbar__actions) {
        grid-template-columns: minmax(0, 1fr) auto;
      }
      .assistant-window--sidebar .assistant-composer__footer {
        flex-wrap: wrap;
        gap: ${token.marginXS}px;
      }
      .assistant-window--sidebar .assistant-composer__actions {
        gap: ${token.marginXXS}px;
      }
      .assistant-window--sidebar .assistant-composer__actions .ant-btn {
        width: ${token.controlHeight}px;
        height: ${token.controlHeight}px;
        min-width: ${token.controlHeight}px;
      }
      .assistant-window--sidebar .assistant-composer__send.ant-btn {
        width: ${token.controlHeight + 4}px;
        height: ${token.controlHeight + 4}px;
        min-width: ${token.controlHeight + 4}px;
      }
      .assistant-window--floating .assistant-panel-header__extra {
        flex-wrap: nowrap;
      }

      /* ---------- History view (reference-aligned session list) ---------- */
      .assistant-history-pane {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: transparent;
      }
      .assistant-history-toolbar {
        flex: none;
        display: flex;
        flex-direction: column;
        gap: ${token.marginSM}px;
        padding: ${token.paddingSM}px ${token.paddingMD}px ${token.paddingXS}px;
      }
      .assistant-history-filters {
        display: flex;
        align-items: center;
        gap: ${token.marginXS}px;
        flex-wrap: wrap;
      }
      .assistant-history-filter {
        appearance: none;
        margin: 0;
        padding: 4px 12px;
        border: 1px solid transparent;
        border-radius: 999px;
        background: transparent;
        color: ${token.colorTextSecondary};
        font: inherit;
        font-size: ${token.fontSizeSM}px;
        font-weight: 500;
        line-height: 1.4;
        cursor: pointer;
        letter-spacing: var(--app-letter-spacing, 0em);
      }
      .assistant-history-filter:hover {
        color: ${token.colorText};
        background: ${token.colorFillTertiary};
      }
      .assistant-history-filter--active {
        border-color: ${token.colorBorder};
        color: ${token.colorText};
        background: ${token.colorBgContainer};
      }
      .assistant-history-filter:focus-visible {
        outline: 2px solid ${token.colorPrimary};
        outline-offset: 2px;
      }
      .assistant-history-search-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: center;
        gap: ${token.marginXS}px;
        width: 100%;
        min-height: ${token.controlHeightLG}px;
      }
      .assistant-history-search-row:has(.assistant-history-toolbar__actions) {
        grid-template-columns: minmax(0, 9fr) minmax(0, 1fr);
      }
      .assistant-history-search.ant-input-affix-wrapper {
        min-width: 0;
        width: 100%;
        height: ${token.controlHeightLG}px;
        border-radius: ${token.borderRadiusLG}px;
      }
      .assistant-history-toolbar__actions {
        min-width: 0;
        height: ${token.controlHeightLG}px;
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: center;
        gap: 2px;
      }
      .assistant-history-action.ant-btn {
        flex: none;
        width: ${token.controlHeight}px;
        height: ${token.controlHeight}px;
        min-width: ${token.controlHeight}px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .assistant-history-clear.ant-btn {
        color: ${token.colorError};
      }
      .assistant-history {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0;
        padding: ${token.paddingXXS}px ${token.paddingSM}px ${token.paddingMD}px;
      }
      .assistant-history--empty {
        align-items: center;
        justify-content: center;
        gap: ${token.marginSM}px;
        padding: ${token.paddingLG}px ${token.paddingMD}px;
      }
      .assistant-history__empty-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: ${token.colorFillTertiary};
        color: ${token.colorTextTertiary};
      }
      .assistant-history__row {
        display: flex;
        align-items: center;
        gap: ${token.marginXS}px;
        width: 100%;
        padding: ${token.paddingSM}px ${token.paddingSM}px;
        border: none;
        border-radius: ${token.borderRadiusLG}px;
        background: transparent;
        color: ${token.colorText};
        text-align: left;
        font: inherit;
        letter-spacing: var(--app-letter-spacing, 0em);
      }
      .assistant-history__row:hover,
      .assistant-history__row:focus-within,
      .assistant-history__row--menu-open {
        background: ${token.colorFillTertiary};
      }
      .assistant-history__row--pinned .assistant-history__row-pin {
        color: ${token.colorPrimary};
      }
      .assistant-history__row-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 4px;
        padding: 0;
        border: none;
        background: none;
        color: inherit;
        text-align: left;
        cursor: pointer;
        font: inherit;
      }
      .assistant-history__row-main:focus-visible {
        outline: 2px solid ${token.colorPrimary};
        outline-offset: 2px;
        border-radius: ${token.borderRadiusSM}px;
      }
      .assistant-history__rename { flex: 1; min-width: 0; }
      .assistant-history__row-title {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 600;
        line-height: 1.35;
      }
      .assistant-history__row-pin {
        flex: none;
        display: inline-flex;
        color: ${token.colorPrimary};
      }
      .assistant-history__row-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        min-width: 0;
        color: ${token.colorTextTertiary};
        font-size: ${token.fontSizeSM}px;
        line-height: 1.35;
      }
      .assistant-history__row-meta-sep {
        color: ${token.colorTextQuaternary};
      }
      .assistant-history__row-mode {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .assistant-history__more.ant-btn {
        flex: none;
        opacity: 0;
        color: ${token.colorTextSecondary};
        transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
      }
      .assistant-history__row:hover .assistant-history__more,
      .assistant-history__row:focus-within .assistant-history__more,
      .assistant-history__more--open {
        opacity: 1;
      }
      .assistant-history__more--open.ant-btn {
        background: ${primaryTint12};
        color: ${token.colorPrimary};
        outline: 1px solid ${token.colorPrimary};
        outline-offset: 0;
      }
      @media (hover: none) {
        .assistant-history__more.ant-btn { opacity: 1; }
      }
      .assistant-header-action--active.ant-btn {
        background: ${primaryTint12};
        color: ${token.colorPrimary};
      }

      /* ---------- Screen-context pill (Rovo-style) ---------- */
      .assistant-context-pill {
        display: inline-flex;
        align-items: center;
        gap: ${token.marginXXS}px;
        padding: 2px ${token.paddingXS}px;
        border: 1px solid ${primaryTint22};
        border-radius: 999px;
        background: ${primaryTint8};
        color: ${token.colorPrimary};
        font-size: ${token.fontSizeSM}px;
        cursor: pointer;
        letter-spacing: var(--app-letter-spacing, 0em);
      }
      .assistant-context-pill--off {
        border-color: ${token.colorBorderSecondary};
        background: transparent;
        color: ${token.colorTextTertiary};
        text-decoration: line-through;
      }
      .assistant-context-pill:hover,
      .assistant-context-pill:focus-visible {
        border-color: ${token.colorPrimary};
        outline: none;
      }

      /* ---------- Loading ---------- */
      .assistant-loading-center {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 240px;
        padding: ${token.paddingLG}px;
      }

      /* ---------- Accessibility: contrast ---------- */
      html[data-contrast="high"] .assistant-bubble--user,
      html[data-contrast="high"] .assistant-card,
      html[data-contrast="high"] .assistant-tool-row,
      html[data-contrast="high"] .assistant-window,
      html[data-contrast="high"] .assistant-composer,
      html[data-contrast="high"] .assistant-welcome__prompts,
      html[data-contrast="high"] .assistant-welcome__chip {
        border-color: ${token.colorText};
      }
      html[data-contrast="high"] .assistant-composer {
        animation: none;
        background: ${token.colorBgContainer};
        border: 1.5px solid ${token.colorText};
      }
      html[data-contrast="high"] .assistant-composer:focus-within {
        border-color: ${token.colorPrimary};
        background: ${token.colorBgContainer};
        box-shadow: none;
      }
      html[data-contrast="high"] .assistant-citation,
      html[data-contrast="high"] .assistant-tool-group__toggle {
        border-color: ${token.colorText};
      }
      /* Keep an obvious keyboard focus ring on every interactive surface. */
      .assistant-card .ant-btn:focus-visible,
      .assistant-content a:focus-visible {
        outline: 2px solid ${token.colorPrimary};
        outline-offset: 1px;
      }

      @keyframes assistant-window-in {
        from { opacity: 0; transform: translateY(14px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes assistant-welcome-in {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes assistant-composer-border {
        to { --assistant-composer-angle: 360deg; }
      }
      @keyframes assistant-avatar-pulse {
        0%, 100% { box-shadow: 0 0 0 0 ${primaryTint22}; }
        50% { box-shadow: 0 0 0 6px transparent; }
      }
      @keyframes assistant-status-in {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes assistant-label-fade {
        from { opacity: 0; transform: translateY(2px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes assistant-blink { to { visibility: hidden; } }
      @keyframes assistant-bounce {
        0%, 80%, 100% { transform: translateY(0) scale(0.7); opacity: 0.35; }
        40% { transform: translateY(-2px) scale(1); opacity: 1; }
      }
      @keyframes assistant-pulse {
        0% { box-shadow: 0 0 0 0 ${primaryTint22}; opacity: 1; }
        70% { box-shadow: 0 0 0 8px transparent; opacity: 0.85; }
        100% { box-shadow: 0 0 0 0 transparent; opacity: 1; }
      }
      @keyframes assistant-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes assistant-indeterminate {
        0% { transform: translateX(-120%); }
        100% { transform: translateX(320%); }
      }
      @media (prefers-reduced-motion: reduce) {
        .assistant-caret::after,
        .assistant-status-chip__dots span,
        .assistant-status-chip__spinner,
        .assistant-status-chip__bar-fill,
        .assistant-status-chip__label,
        .assistant-tool-row__spinner,
        .assistant-tool-row__bar,
        .assistant-welcome__avatar { animation: none; }
        .assistant-window,
        .assistant-fab,
        .assistant-status-chip,
        .assistant-welcome__hero,
        .assistant-welcome__prompts,
        .assistant-welcome__chip,
        .assistant-composer {
          animation: none;
          transition: none;
        }
        .assistant-composer {
          border-color: ${primaryTint38};
          background: ${token.colorBgContainer};
        }
        .assistant-composer:focus-within {
          border-color: ${token.colorPrimary};
          background: ${token.colorBgContainer};
        }
        .assistant-messages { scroll-behavior: auto; }
      }

      @media (max-width: 767px) {
        /* Mobile: fill viewport (responsive), not a selectable display mode */
        .assistant-window,
        .assistant-window--floating,
        .assistant-window--sidebar {
          inset: 0;
          width: auto;
          height: auto;
          border: none;
          border-radius: 0;
        }
        .assistant-display-mode-menu,
        [data-testid="assistant-display-mode"] {
          display: none !important;
        }
        .assistant-window__header,
        .assistant-window__footer {
          padding-left: ${token.paddingSM}px;
          padding-right: ${token.paddingSM}px;
        }
        .assistant-panel-header__extra {
          gap: 0;
          max-width: min(48%, 180px);
          overflow-x: auto;
        }
        .assistant-messages {
          padding: ${token.paddingSM}px;
          gap: ${token.marginSM}px;
        }
        .assistant-row {
          display: flex;
          gap: ${token.marginXS}px;
        }
        .assistant-row:not(.assistant-row--user) {
          display: flex;
        }
        .assistant-row--status {
          align-items: center;
        }
        .assistant-status-chip,
        .assistant-status-chip--cold {
          max-width: 100%;
        }
        .assistant-bubble { max-width: 96%; }
        .assistant-bubble-stack,
        .assistant-bubble-stack--user { max-width: 100%; }
        .assistant-avatar { display: none; }
        .assistant-meta,
        .assistant-actions-wrap,
        .assistant-feedback-inline {
          max-width: 100%;
        }
        .assistant-actions {
          gap: 0;
        }
        .assistant-welcome {
          padding: ${token.paddingMD}px ${token.paddingSM}px;
          justify-content: flex-start;
        }
        .assistant-welcome__chip {
          max-width: 160px;
        }
        .assistant-welcome__prompts {
          padding-right: ${token.paddingLG}px;
        }
        .assistant-history-search-row:has(.assistant-history-toolbar__actions) {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .assistant-card__footer .ant-btn,
        .assistant-card__actions .ant-btn { flex: 1; }
      }
    `}</style>
    </>
  );
}
