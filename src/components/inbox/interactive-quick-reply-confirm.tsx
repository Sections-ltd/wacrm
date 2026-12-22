"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { InteractivePreview } from "@/components/interactive/interactive-preview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { InteractiveMessagePayload } from "@/types";

interface InteractiveQuickReplyConfirmProps {
  open: boolean;
  title: string;
  payload: InteractiveMessagePayload | null;
  onOpenChange: (open: boolean) => void;
  onSend: () => void;
}

/**
 * Confirm-and-send for a saved interactive quick reply. Shows a
 * WhatsApp-style preview and a Send button — the builder stays closed.
 */
export function InteractiveQuickReplyConfirm({
  open,
  title,
  payload,
  onOpenChange,
  onSend,
}: InteractiveQuickReplyConfirmProps) {
  const t = useTranslations("Inbox.composer");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title || t("sendInteractiveQuickReply")}</DialogTitle>
          <DialogDescription>
            {t("sendInteractiveQuickReplyHint")}
          </DialogDescription>
        </DialogHeader>
        {payload ? (
          <div className="flex justify-center py-2">
            <InteractivePreview payload={payload} />
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={onSend} disabled={!payload}>
            <Send className="mr-1 h-4 w-4" />
            {t("send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
