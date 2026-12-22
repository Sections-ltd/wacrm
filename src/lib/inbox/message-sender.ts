import type { Message, Profile } from "@/types";
import { isTempMessage } from "@/lib/inbox/optimistic-messages";

export type MessageSenderKind = "agent" | "bot" | "unknown";

export interface MessageSenderIdentity {
  kind: MessageSenderKind;
  /** Display name when we know who sent it. Null for bot / unknown. */
  name: string | null;
  avatarUrl: string | null;
  /** Single letter shown when there is no profile picture. */
  letter: string;
}

export type SenderProfile = Pick<Profile, "full_name" | "email" | "avatar_url">;

export interface CurrentSenderFallback {
  id: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

/** First letter of a display name, or `?` when nothing usable is present. */
export function senderLetter(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "?";
  return trimmed.charAt(0).toUpperCase();
}

function profileName(profile: SenderProfile | undefined): string | null {
  const name = profile?.full_name?.trim() || profile?.email?.trim() || "";
  return name || null;
}

/**
 * Who sent an outbound inbox message. Customer messages return null —
 * the thread already identifies the contact in the header.
 *
 * Historical agent rows with no `sender_id` stay unattributed. Only an
 * in-flight optimistic send may fall back to the signed-in user, so a
 * teammate's older reply is never labelled as the current viewer.
 */
export function resolveOutboundSender(
  message: Pick<Message, "id" | "sender_type" | "sender_id">,
  profilesByUserId: ReadonlyMap<string, SenderProfile>,
  currentUser?: CurrentSenderFallback | null,
): MessageSenderIdentity | null {
  if (message.sender_type === "customer") return null;

  if (message.sender_type === "bot") {
    return { kind: "bot", name: null, avatarUrl: null, letter: "AI" };
  }

  const senderId =
    message.sender_id ||
    (isTempMessage(message) ? currentUser?.id : undefined) ||
    null;

  if (!senderId) {
    return { kind: "unknown", name: null, avatarUrl: null, letter: "?" };
  }

  const profile = profilesByUserId.get(senderId);
  const fallback =
    currentUser && currentUser.id === senderId ? currentUser : null;
  const name =
    profileName(profile) ||
    fallback?.name?.trim() ||
    fallback?.email?.trim() ||
    null;
  const avatarUrl = profile?.avatar_url || fallback?.avatarUrl || null;

  return {
    kind: "agent",
    name,
    avatarUrl,
    letter: senderLetter(name),
  };
}
