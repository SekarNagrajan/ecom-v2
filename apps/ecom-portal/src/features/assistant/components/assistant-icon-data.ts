/**
 * Geometry for the assistant icon set (18×18 grid, filled style like the Nav*
 * icons). Kept as plain data so the React components and any static preview
 * render the exact same shapes.
 *
 * Every icon has two layers:
 *   a — default state  (chatbot identity)
 *   b — hover/active   (shipping + AI glyph, animated)
 */

export type IconNode = {
  t: "path" | "circle" | "rect" | "g";
  /** CSS class hooks used by assistant-icons.tsx animations. */
  cls?: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rx?: number;
  evenodd?: boolean;
  /** Stroked decoration (waves, dotted route) — only these use stroke. */
  stroke?: { width: number; dash?: string };
  /** Per-node CSS custom properties (animation delay, offset path …). */
  vars?: Record<string, string | number>;
  children?: IconNode[];
};

export type IconDef = {
  viewBox: string;
  a: IconNode[];
  b: IconNode[];
};

const n = (v: number) => +v.toFixed(2);

/** Concave 4-point sparkle ("AI" mark) centred on (cx, cy). */
export function sparkle(cx: number, cy: number, r: number): string {
  const a = 0.1 * r;
  const b = 0.35 * r;
  const P = (x: number, y: number) => `${n(cx + x)} ${n(cy + y)}`;
  return [
    `M${P(0, -r)}`,
    `C${P(a, -b)} ${P(b, -a)} ${P(r, 0)}`,
    `C${P(b, a)} ${P(a, b)} ${P(0, r)}`,
    `C${P(-a, b)} ${P(-b, a)} ${P(-r, 0)}`,
    `C${P(-b, -a)} ${P(-a, -b)} ${P(0, -r)}Z`,
  ].join(" ");
}

/** Ring (outer minus inner circle) as an even-odd path. */
function ring(cx: number, cy: number, ro: number, ri: number): string {
  const c = (r: number) =>
    `M${n(cx - r)} ${cy} a${r} ${r} 0 1 0 ${n(2 * r)} 0 a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
  return `${c(ro)} ${c(ri)}`;
}

const WAVE =
  "M-6.4 15.8 q1.6 -1.3 3.2 0 t3.2 0 t3.2 0 t3.2 0 t3.2 0 t3.2 0 t3.2 0 t3.2 0";

/* ------------------------------------------------------------------ */
/* 1 · Launcher: chat bubble ↔ container ship with AI sparkle          */
/* ------------------------------------------------------------------ */
export const CHATBOT_ICON: IconDef = {
  viewBox: "0 0 18 18",
  a: [
    {
      t: "path",
      evenodd: true,
      d: "M4 2.5H14A2.5 2.5 0 0 1 16.5 5V10.5A2.5 2.5 0 0 1 14 13H8.6L5 16.2V13H4A2.5 2.5 0 0 1 1.5 10.5V5A2.5 2.5 0 0 1 4 2.5ZM4 3.6H14A1.4 1.4 0 0 1 15.4 5V10.5A1.4 1.4 0 0 1 14 11.9H8.2L6.1 13.8V11.9H4A1.4 1.4 0 0 1 2.6 10.5V5A1.4 1.4 0 0 1 4 3.6Z",
    },
    { t: "circle", cls: "ai-eye", cx: 6.4, cy: 7.2, r: 1.05 },
    { t: "circle", cls: "ai-eye", cx: 11.6, cy: 7.2, r: 1.05 },
    {
      t: "path",
      d: "M7.7 9.1H10.3A0.5 0.5 0 0 1 10.3 10.1H7.7A0.5 0.5 0 0 1 7.7 9.1Z",
    },
  ],
  b: [
    // data bits (digital stream)
    { t: "rect", cls: "ai-bit", x: 2.2, y: 2.3, w: 1.1, h: 1.1, vars: { "--ai-d": 0 } },
    { t: "rect", cls: "ai-bit", x: 4.2, y: 2.3, w: 1.1, h: 1.1, vars: { "--ai-d": 1 } },
    { t: "rect", cls: "ai-bit", x: 6.2, y: 2.3, w: 1.1, h: 1.1, vars: { "--ai-d": 2 } },
    // AI sparkle
    { t: "path", cls: "ai-twinkle", d: sparkle(14.6, 3.3, 2.2) },
    {
      t: "g",
      cls: "ai-ship",
      children: [
        // containers: top tier then bottom tier
        { t: "rect", x: 3.9, y: 5.9, w: 2.3, h: 2, rx: 0.3 },
        { t: "rect", cls: "ai-scan", x: 6.5, y: 5.9, w: 2.3, h: 2, rx: 0.3, vars: { "--ai-d": 1 } },
        { t: "rect", cls: "ai-scan", x: 2.6, y: 8.2, w: 2.3, h: 2, rx: 0.3, vars: { "--ai-d": 0 } },
        { t: "rect", x: 5.2, y: 8.2, w: 2.3, h: 2, rx: 0.3 },
        { t: "rect", cls: "ai-scan", x: 7.8, y: 8.2, w: 2.3, h: 2, rx: 0.3, vars: { "--ai-d": 2 } },
        // bridge + funnel
        { t: "rect", x: 11.2, y: 7.6, w: 3.2, h: 2.6, rx: 0.4 },
        { t: "rect", x: 12.1, y: 5.8, w: 1.4, h: 1.4, rx: 0.3 },
        // hull
        { t: "path", d: "M2 10.6H16L14 14.4H4Z" },
      ],
    },
    {
      t: "g",
      cls: "ai-clip",
      children: [
        { t: "path", cls: "ai-wave", d: WAVE, stroke: { width: 1 } },
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2 · Avatar: fixed robot (chat header / messages / welcome) — no morph */
/* ------------------------------------------------------------------ */
export const BOT_AVATAR_ICON: IconDef = {
  viewBox: "0 0 18 18",
  a: [
    {
      t: "path",
      evenodd: true,
      d: "M5.5 4.5H12.5A3 3 0 0 1 15.5 7.5V11.5A3 3 0 0 1 12.5 14.5H5.5A3 3 0 0 1 2.5 11.5V7.5A3 3 0 0 1 5.5 4.5ZM5.5 5.6H12.5A1.9 1.9 0 0 1 14.4 7.5V11.5A1.9 1.9 0 0 1 12.5 13.4H5.5A1.9 1.9 0 0 1 3.6 11.5V7.5A1.9 1.9 0 0 1 5.5 5.6Z",
    },
    { t: "rect", x: 8.45, y: 2.1, w: 1.1, h: 2.2, rx: 0.4 },
    { t: "circle", cls: "ai-twinkle", cx: 9, cy: 1.6, r: 1 },
    { t: "rect", x: 0.6, y: 8, w: 1.2, h: 3, rx: 0.6 },
    { t: "rect", x: 16.2, y: 8, w: 1.2, h: 3, rx: 0.6 },
    { t: "circle", cls: "ai-eye", cx: 6.6, cy: 8.8, r: 1.1 },
    { t: "circle", cls: "ai-eye", cx: 11.4, cy: 8.8, r: 1.1 },
    { t: "rect", x: 7.5, y: 11, w: 3, h: 0.9, rx: 0.45 },
  ],
  // Chat avatar stays a robot (blink + twinkle only); no hover morph layer.
  b: [],
};

/* ------------------------------------------------------------------ */
/* 3 · Spark: AI sparkles ↔ route with a data packet in transit        */
/* ------------------------------------------------------------------ */
const ROUTE = "M5.7 12.6 C9.5 12.8 7.5 6.6 12.3 6.3";

export const SPARK_ROUTE_ICON: IconDef = {
  viewBox: "0 0 18 18",
  a: [
    { t: "path", d: sparkle(7.4, 9.6, 6) },
    { t: "path", cls: "ai-twinkle", d: sparkle(14.3, 3.7, 2.4) },
    { t: "path", cls: "ai-twinkle ai-twinkle--late", d: sparkle(14.6, 14, 1.6) },
  ],
  b: [
    { t: "path", evenodd: true, d: ring(3.6, 13.6, 2.3, 1.3) },
    { t: "path", evenodd: true, d: ring(14.4, 4.6, 2.6, 1.5) },
    { t: "circle", cls: "ai-core", cx: 14.4, cy: 4.6, r: 0.6 },
    {
      t: "path",
      cls: "ai-route",
      d: ROUTE,
      stroke: { width: 1, dash: "1 1.7" },
    },
    {
      t: "path",
      cls: "ai-packet",
      d: sparkle(0, 0, 1.5),
      vars: { "--ai-route": `path("${ROUTE}")` },
    },
  ],
};
