/**
 * One-line summary of a flow run event payload for the run history.
 * Error events store the useful text in `detail`; showing only
 * `reason` hides why a send failed.
 */
export function summarizeFlowRunPayload(
  payload: Record<string, unknown>,
): string {
  const reason =
    typeof payload.reason === "string" && payload.reason ? payload.reason : "";
  const detail =
    typeof payload.detail === "string" && payload.detail ? payload.detail : "";
  if (reason && detail) return `reason=${reason} · ${detail}`;
  if (reason) return `reason=${reason}`;
  if (detail) return detail;

  const keys = ["reply_id", "captured_key", "advancing_to"];
  for (const key of keys) {
    const value = payload[key];
    if (value !== null && value !== undefined && value !== "") {
      return `${key}=${String(value).slice(0, 80)}`;
    }
  }
  return "";
}
