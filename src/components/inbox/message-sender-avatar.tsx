"use client";

import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import type { MessageSenderIdentity } from "@/lib/inbox/message-sender";

interface MessageSenderAvatarProps {
  sender: MessageSenderIdentity;
}

/**
 * Small identity bubble beside an outbound inbox message: the teammate's
 * profile picture, or the first letter of their name when they have none.
 */
export function MessageSenderAvatar({ sender }: MessageSenderAvatarProps) {
  const t = useTranslations("Inbox.bubble");
  const label =
    sender.kind === "bot"
      ? t("sentByBot")
      : sender.name
        ? t("sentBy", { name: sender.name })
        : t("sentByUnknown");

  return (
    <span
      className="mb-0.5 inline-flex shrink-0"
      title={label}
      aria-label={label}
    >
      <Avatar size="sm" className="size-6">
        {sender.avatarUrl ? (
          <AvatarImage src={sender.avatarUrl} alt="" />
        ) : null}
        <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">
          {sender.kind === "bot" ? (
            <Sparkles className="h-3 w-3" aria-hidden />
          ) : (
            sender.letter
          )}
        </AvatarFallback>
      </Avatar>
    </span>
  );
}
