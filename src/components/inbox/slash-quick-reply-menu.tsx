"use client";

import { Loader2, MessageSquare, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { interactivePayloadPreviewText } from "@/lib/whatsapp/interactive";
import type { QuickReply } from "@/types";

interface SlashQuickReplyMenuProps {
  items: QuickReply[];
  loading: boolean;
  highlight: number;
  query: string;
  onHighlight: (index: number) => void;
  onPick: (qr: QuickReply) => void;
}

/**
 * Composer dropdown opened by typing `/`. Lists saved quick replies
 * filtered by the letters after the slash. Keyboard highlight is owned
 * by the composer so arrow keys and Enter stay on the textarea.
 */
export function SlashQuickReplyMenu({
  items,
  loading,
  highlight,
  query,
  onHighlight,
  onPick,
}: SlashQuickReplyMenuProps) {
  const t = useTranslations("Inbox.composer");

  return (
    <div
      role="listbox"
      aria-label={t("quickReplies")}
      className="absolute bottom-full left-0 z-20 mb-1 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-md"
    >
      <p className="px-2 py-1 text-[10px] text-muted-foreground">
        {query
          ? t("slashQuickRepliesFilter", { query })
          : t("slashQuickRepliesHint")}
      </p>
      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : items.length === 0 ? (
        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
          {query ? t("slashQuickRepliesEmpty") : t("quickRepliesEmpty")}
        </p>
      ) : (
        items.map((qr, index) => {
          const active = index === highlight;
          return (
            <button
              key={qr.id}
              type="button"
              role="option"
              aria-selected={active}
              onMouseEnter={() => onHighlight(index)}
              onMouseDown={(e) => {
                // Keep focus in the textarea so the composer doesn't blur
                // before the click handler runs.
                e.preventDefault();
              }}
              onClick={() => onPick(qr)}
              className={cn(
                "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left",
                active ? "bg-muted" : "hover:bg-muted/60",
              )}
            >
              {qr.kind === "interactive" ? (
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              ) : (
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {qr.title}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {qr.kind === "interactive" && qr.interactive_payload
                    ? interactivePayloadPreviewText(qr.interactive_payload)
                    : qr.content_text}
                </span>
              </span>
            </button>
          );
        })
      )}
    </div>
  );
}
