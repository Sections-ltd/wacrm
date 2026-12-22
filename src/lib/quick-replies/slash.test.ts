import { describe, expect, it } from 'vitest'

import type { QuickReply } from '@/types'

import {
  clampSlashHighlight,
  filterQuickReplies,
  moveSlashHighlight,
  parseSlashQuery,
} from './slash'

function reply(partial: Partial<QuickReply> & Pick<QuickReply, 'id' | 'title' | 'kind'>): QuickReply {
  return {
    account_id: 'acct',
    user_id: 'user',
    content_text: null,
    interactive_payload: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...partial,
  }
}

const items: QuickReply[] = [
  reply({
    id: '1',
    title: 'Thanks',
    kind: 'text',
    content_text: "Thanks for reaching out — we'll reply shortly.",
  }),
  reply({
    id: '2',
    title: 'Hours',
    kind: 'text',
    content_text: 'We are open 9 to 5.',
  }),
  reply({
    id: '3',
    title: 'Pick a slot',
    kind: 'interactive',
    interactive_payload: {
      kind: 'buttons',
      body: 'Choose a time',
      buttons: [{ id: 'am', title: 'Morning' }],
    },
  }),
]

describe('parseSlashQuery', () => {
  it('opens on a leading slash and returns the filter text', () => {
    expect(parseSlashQuery('/')).toBe('')
    expect(parseSlashQuery('/th')).toBe('th')
    expect(parseSlashQuery('/thanks please')).toBe('thanks please')
  })

  it('stays closed for ordinary drafts and multiline text', () => {
    expect(parseSlashQuery('')).toBeNull()
    expect(parseSlashQuery('hello')).toBeNull()
    expect(parseSlashQuery('see /thanks')).toBeNull()
    expect(parseSlashQuery('/thanks\nmore')).toBeNull()
  })
})

describe('filterQuickReplies', () => {
  it('returns every reply when the query is empty', () => {
    expect(filterQuickReplies(items, '')).toEqual(items)
    expect(filterQuickReplies(items, '   ')).toEqual(items)
  })

  it('matches title or preview text, case-insensitively', () => {
    expect(filterQuickReplies(items, 'THA').map((qr) => qr.id)).toEqual(['1'])
    expect(filterQuickReplies(items, '9 to 5').map((qr) => qr.id)).toEqual(['2'])
    expect(filterQuickReplies(items, 'choose').map((qr) => qr.id)).toEqual(['3'])
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterQuickReplies(items, 'zzzz')).toEqual([])
  })
})

describe('slash highlight', () => {
  it('wraps arrow movement around the list', () => {
    expect(moveSlashHighlight(0, 1, 3)).toBe(1)
    expect(moveSlashHighlight(2, 1, 3)).toBe(0)
    expect(moveSlashHighlight(0, -1, 3)).toBe(2)
  })

  it('clamps when the filtered list shrinks', () => {
    expect(clampSlashHighlight(4, 2)).toBe(1)
    expect(clampSlashHighlight(-1, 2)).toBe(0)
    expect(clampSlashHighlight(0, 0)).toBe(0)
  })
})
