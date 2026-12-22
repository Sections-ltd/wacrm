import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import messages from "@app-messages";
import { MessageBubble } from "./message-bubble";
import type { Message } from "@/types";

function renderBubble(
  message: Message,
  sender: Parameters<typeof MessageBubble>[0]["sender"],
) {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <MessageBubble message={message} sender={sender} />
    </NextIntlClientProvider>,
  );
}

const outbound: Message = {
  id: "m1",
  conversation_id: "c1",
  sender_type: "agent",
  sender_id: "user-1",
  content_type: "text",
  content_text: "On my way",
  status: "sent",
  created_at: "2026-12-22T10:00:00.000Z",
};

describe("outbound sender avatar", () => {
  it("shows the teammate profile picture next to a sent message", () => {
    const html = renderBubble(outbound, {
      kind: "agent",
      name: "Hussein",
      avatarUrl: "/api/media/avatars/user-1/avatar.png",
      letter: "H",
    });

    expect(html).toContain("On my way");
    expect(html).toContain("Sent by Hussein");
    expect(html).toContain('data-slot="avatar"');
    // Base UI keeps the letter fallback in the static markup until the
    // picture loads in the browser.
    expect(html).toContain(">H<");
  });

  it("shows the profile letter when there is no picture", () => {
    const html = renderBubble(outbound, {
      kind: "agent",
      name: "Ibrahim",
      avatarUrl: null,
      letter: "I",
    });

    expect(html).toContain(">I<");
    expect(html).toContain("Sent by Ibrahim");
    expect(html).not.toContain("<img");
  });

  it("does not add a sender bubble to customer messages", () => {
    const html = renderBubble(
      { ...outbound, sender_type: "customer", content_text: "Hello" },
      null,
    );

    expect(html).toContain("Hello");
    expect(html).not.toContain("Sent by");
  });
});
