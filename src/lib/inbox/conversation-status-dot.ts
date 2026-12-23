import type { ConversationStatus } from "@/types";

/**
 * Colour class for the inbox status dot. Open conversations show no
 * dot; pending stays orange and closed stays grey.
 */
export function conversationStatusDotClass(
  status: ConversationStatus,
): string | null {
  if (status === "pending") return "bg-amber-500";
  if (status === "closed") return "bg-muted-foreground";
  return null;
}
