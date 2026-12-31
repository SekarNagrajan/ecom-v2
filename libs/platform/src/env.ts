// Modified by Sekar Nagarajan (2026-11-13 00:45)
/**
 * Typed `import.meta.env` for the portal. Every `VITE_*` key the app reads is declared here so a
 * typo or a bad value is caught at startup instead of silently falling back to mock mode.
 *
 * In development a parse failure logs the issues and falls back to safe defaults. In a production
 * build it throws, because shipping a build that quietly points at the mock backend is worse than a
 * visible startup error.
 *
 * Important: each `VITE_*` key must be read as a static `import.meta.env.VITE_*` property so Vite
 * can replace it at build time. Dynamic access like `import.meta.env[key]` is not inlined and
 * breaks Production/Preview env vars on Vercel.
 */
import { z } from "zod";

const booleanFlag = z
  .enum(["true", "false"])
  .optional()
  .transform((value) => value === "true");

const EnvSchema = z.object({
  VITE_API_URL: z.url().default("http://localhost:8080"),
  VITE_API_MODE: z.enum(["mock", "real"]).default("mock"),
  VITE_APP_TITLE: z.string().default("Solverminds E-Commerce Portal"),
  /** AG Grid Enterprise key; also injected at build time as `__AG_GRID_LICENSE_KEY__` for shared-ui. */
  VITE_AG_GRID_LICENSE_KEY: z.string().optional(),
  /** WebSocket proxy for live AIS vessel positions (tracking map). */
  VITE_AIS_PROXY_URL: z.string().optional(),
  /** Conversational assistant launcher (roadmap F11); off unless explicitly "true". */
  VITE_ASSISTANT_ENABLED: booleanFlag,
  /** When true, MSW stubs /api/assistant/* instead of passthrough to the AI service. */
  VITE_AI_ASSISTANT_USE_MSW_STUB: booleanFlag,
  /** Idle timeout before the session ends (ms). Legacy parity: 30 min. */
  VITE_SESSION_IDLE_MS: z.coerce.number().int().positive().default(30 * 60_000),
  /** How long before the idle deadline the expiry warning shows (ms). Legacy parity: 5 min. */
  VITE_SESSION_WARN_MS: z.coerce.number().int().positive().default(5 * 60_000),
  /** Mock-mode access-token lifetime (ms), to demo refresh/expiry quickly. */
  VITE_MOCK_TOKEN_TTL_MS: z.coerce.number().int().positive().default(15 * 60_000),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

const FALLBACK: EnvConfig = {
  VITE_API_URL: "http://localhost:8080",
  VITE_API_MODE: "mock",
  VITE_APP_TITLE: "Solverminds E-Commerce Portal",
  VITE_AG_GRID_LICENSE_KEY: undefined,
  VITE_AIS_PROXY_URL: undefined,
  VITE_ASSISTANT_ENABLED: false,
  VITE_AI_ASSISTANT_USE_MSW_STUB: false,
  VITE_SESSION_IDLE_MS: 30 * 60_000,
  VITE_SESSION_WARN_MS: 5 * 60_000,
  VITE_MOCK_TOKEN_TTL_MS: 15 * 60_000,
};

/** Empty strings in `.env` files mean "unset", not "empty value". */
const blankToUndefined = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

function parseEnv(): EnvConfig {
  // Static property reads only — required for Vite production inlining.
  const candidate = {
    VITE_API_URL: blankToUndefined(import.meta.env.VITE_API_URL),
    VITE_API_MODE: blankToUndefined(import.meta.env.VITE_API_MODE),
    VITE_APP_TITLE: blankToUndefined(import.meta.env.VITE_APP_TITLE),
    VITE_AG_GRID_LICENSE_KEY: blankToUndefined(import.meta.env.VITE_AG_GRID_LICENSE_KEY),
    VITE_AIS_PROXY_URL: blankToUndefined(import.meta.env.VITE_AIS_PROXY_URL),
    VITE_ASSISTANT_ENABLED: blankToUndefined(import.meta.env.VITE_ASSISTANT_ENABLED),
    VITE_AI_ASSISTANT_USE_MSW_STUB: blankToUndefined(
      import.meta.env.VITE_AI_ASSISTANT_USE_MSW_STUB,
    ),
    VITE_SESSION_IDLE_MS: blankToUndefined(import.meta.env.VITE_SESSION_IDLE_MS),
    VITE_SESSION_WARN_MS: blankToUndefined(import.meta.env.VITE_SESSION_WARN_MS),
    VITE_MOCK_TOKEN_TTL_MS: blankToUndefined(import.meta.env.VITE_MOCK_TOKEN_TTL_MS),
  };

  const result = EnvSchema.safeParse(candidate);
  if (result.success) return result.data;

  const issues = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  if (import.meta.env.PROD) {
    throw new Error(`Invalid environment configuration — ${issues}`);
  }
  console.warn(`⚠️ Environment config fallback active (mock mode): ${issues}`);
  return FALLBACK;
}

export const env = parseEnv();
