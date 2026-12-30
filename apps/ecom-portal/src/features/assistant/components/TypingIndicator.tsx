// Modified by Sekar Nagarajan (2026-12-30 21:34)
import { AssistantAvatar } from "./AssistantAvatar";
import { AssistantStatusChip } from "./AssistantStatusChip";

export function TypingIndicator() {
  return (
    <div className="assistant-row assistant-row--status">
      <AssistantAvatar />
      <AssistantStatusChip />
    </div>
  );
}
