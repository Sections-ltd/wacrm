import { interactivePayloadPreviewText } from '@/lib/whatsapp/interactive'
import type { QuickReply } from '@/types'

/**
 * Slash-command query for the inbox composer. Active only when the
 * draft starts with `/` and stays on a single line, so a normal
 * message that happens to contain a slash is left alone.
 *
 * Returns the filter text after `/` (may be empty), or `null` when
 * the slash menu should stay closed.
 */
export function parseSlashQuery(text: string): string | null {
  if (!text.startsWith('/')) return null
  if (text.includes('\n')) return null
  return text.slice(1)
}

function haystack(qr: QuickReply): string {
  const preview =
    qr.kind === 'interactive' && qr.interactive_payload
      ? interactivePayloadPreviewText(qr.interactive_payload)
      : (qr.content_text ?? '')
  return `${qr.title} ${preview}`.toLowerCase()
}

/** Case-insensitive filter over title and preview text. Empty query keeps the full list. */
export function filterQuickReplies(
  items: QuickReply[],
  query: string,
): QuickReply[] {
  const q = query.trim().toLowerCase()
  if (!q) return items
  return items.filter((qr) => haystack(qr).includes(q))
}

/** Move the highlight by `delta`, wrapping around the list. */
export function moveSlashHighlight(
  current: number,
  delta: number,
  length: number,
): number {
  if (length <= 0) return 0
  return (current + delta + length) % length
}

/** Keep the highlight inside the current filtered list. */
export function clampSlashHighlight(current: number, length: number): number {
  if (length <= 0) return 0
  if (current < 0) return 0
  if (current >= length) return length - 1
  return current
}
