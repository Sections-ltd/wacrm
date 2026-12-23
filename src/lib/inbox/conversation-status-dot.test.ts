import { describe, expect, it } from "vitest";
import { conversationStatusDotClass } from "./conversation-status-dot";

describe("conversationStatusDotClass", () => {
  it("hides the dot for open conversations", () => {
    expect(conversationStatusDotClass("open")).toBeNull();
  });

  it("keeps pending orange and closed grey", () => {
    expect(conversationStatusDotClass("pending")).toBe("bg-amber-500");
    expect(conversationStatusDotClass("closed")).toBe("bg-muted-foreground");
  });
});
