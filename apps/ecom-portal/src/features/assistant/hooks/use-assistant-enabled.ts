// Created by Sekar Nagarajan (2026-12-30 16:40)
import { useTenantStore } from "@solverminds/auth";
import { env } from "@solverminds/platform";

/**
 * Assistant visibility: deploy kill switch AND per-tenant plugin flag.
 * Env off → hidden everywhere. Tenant `enableAssistant: false` → hidden for that org.
 * Missing tenant flag (older APIs) defaults to enabled when env is on.
 */
export function useAssistantEnabled(): boolean {
  const tenantEnabled = useTenantStore((s) => {
    const flag = s.activeTenant.features.enableAssistant;
    return flag !== false;
  });
  return env.VITE_ASSISTANT_ENABLED === "true" && tenantEnabled;
}
