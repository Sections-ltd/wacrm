import { describe, expect, it } from "vitest";
import {
  resolveOutboundSender,
  senderLetter,
  type SenderProfile,
} from "./message-sender";

const profiles = new Map<string, SenderProfile>([
  [
    "user-hussein",
    {
      full_name: "Hussein Al-Rubaye",
      email: "hussein@example.com",
      avatar_url: "/api/media/avatars/user-hussein/avatar.png",
    },
  ],
  [
    "user-nophoto",
    { full_name: "Ibrahim", email: "ibrahim@example.com", avatar_url: undefined },
  ],
]);

describe("senderLetter", () => {
  it("uses the first letter of the name", () => {
    expect(senderLetter("Hussein")).toBe("H");
  });

  it("falls back to ? when the name is empty", () => {
    expect(senderLetter("")).toBe("?");
    expect(senderLetter(null)).toBe("?");
  });
});

describe("resolveOutboundSender", () => {
  it("returns null for customer messages", () => {
    expect(
      resolveOutboundSender(
        { id: "m1", sender_type: "customer" },
        profiles,
      ),
    ).toBeNull();
  });

  it("resolves an agent from sender_id, including the profile picture", () => {
    expect(
      resolveOutboundSender(
        { id: "m2", sender_type: "agent", sender_id: "user-hussein" },
        profiles,
      ),
    ).toEqual({
      kind: "agent",
      name: "Hussein Al-Rubaye",
      avatarUrl: "/api/media/avatars/user-hussein/avatar.png",
      letter: "H",
    });
  });

  it("uses the profile letter when the teammate has no picture", () => {
    expect(
      resolveOutboundSender(
        { id: "m3", sender_type: "agent", sender_id: "user-nophoto" },
        profiles,
      ),
    ).toEqual({
      kind: "agent",
      name: "Ibrahim",
      avatarUrl: null,
      letter: "I",
    });
  });

  it("does not attribute a historical agent message with no sender_id to the viewer", () => {
    expect(
      resolveOutboundSender(
        { id: "m4", sender_type: "agent" },
        profiles,
        { id: "user-hussein", name: "Hussein Al-Rubaye" },
      ),
    ).toEqual({
      kind: "unknown",
      name: null,
      avatarUrl: null,
      letter: "?",
    });
  });

  it("falls back to the signed-in user for an optimistic send", () => {
    expect(
      resolveOutboundSender(
        { id: "temp-1-1", sender_type: "agent" },
        profiles,
        {
          id: "user-hussein",
          name: "Hussein Al-Rubaye",
          avatarUrl: "/api/media/avatars/user-hussein/avatar.png",
        },
      ),
    ).toEqual({
      kind: "agent",
      name: "Hussein Al-Rubaye",
      avatarUrl: "/api/media/avatars/user-hussein/avatar.png",
      letter: "H",
    });
  });

  it("marks bot sends separately from human agents", () => {
    expect(
      resolveOutboundSender({ id: "m5", sender_type: "bot" }, profiles),
    ).toEqual({
      kind: "bot",
      name: null,
      avatarUrl: null,
      letter: "AI",
    });
  });
});
