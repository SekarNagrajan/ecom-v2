// Modified by Sekar Nagarajan (2026-12-30 12:25)
import { AssistantAvatar } from "./AssistantAvatar";
import { AssistantStatusChip } from "./AssistantStatusChip";

export function TypingIndicator() {
  return (
    <div className="assistant-row">
      <AssistantAvatar />
      <AssistantStatusChip />
    </div>
  );
}
