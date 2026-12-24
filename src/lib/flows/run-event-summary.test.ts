import { describe, expect, it } from "vitest";
import { summarizeFlowRunPayload } from "./run-event-summary";

describe("summarizeFlowRunPayload", () => {
  it("shows the send failure detail beside the reason", () => {
    expect(
      summarizeFlowRunPayload({
        reason: "send_list_failed",
        detail: "Interactive list buttonLabel \"Choose an option\" exceeds 20 chars.",
      }),
    ).toBe(
      'reason=send_list_failed · Interactive list buttonLabel "Choose an option" exceeds 20 chars.',
    );
  });

  it("keeps reply ids for successful taps", () => {
    expect(summarizeFlowRunPayload({ reply_id: "row_1" })).toBe("reply_id=row_1");
  });
});
