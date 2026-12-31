// Modified by Sekar Nagarajan (2026-12-30 14:15)
import { AppIcon } from "../../../components/icons";
import { AssistantBotAvatarIcon } from "./assistant-icons";

/** Shared robot mark used in the message list and typing indicator. */
export function AssistantAvatar({ size = 18 }: { size?: number }) {
  return (
    <span className="assistant-avatar" aria-hidden>
      <AppIcon icon={AssistantBotAvatarIcon} size={size} />
    </span>
  );
}
