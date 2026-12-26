import assert from 'node:assert/strict'
import { test } from 'node:test'
import spec from 'commonmark-spec'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'
import remarkThaiFriendly from 'remark-thai-friendly'
import { html, plain, thai } from './helpers.js'

const examples = spec.tests.map((d) => ({ ...d, markdown: d.markdown.replaceAll('→', '\t') }))

test(`all ${examples.length} CommonMark spec examples are unchanged`, () => {
  assert.ok(examples.length > 600)
  for (const { markdown, number } of examples) {
    assert.equal(thai(markdown), plain(markdown), `example ${number}`)
    for (const others of [[], [remarkGfm], [remarkCjkFriendly]]) {
      const without = html(markdown, ...others)
      assert.equal(html(markdown, ...others, remarkThaiFriendly), without, `example ${number}`)
      assert.equal(html(markdown, remarkThaiFriendly, ...others), without, `example ${number}`)
    }
  }
})

/** Small seeded generator (mulberry32), so a failure can be repeated. */
const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
}

const unchanged = (alphabet) => {
  const next = random(1)
  for (let i = 0; i < 20_000; i++) {
    const length = 1 + Math.floor(next() * 14)
    const source = Array.from({ length }, () => alphabet[Math.floor(next() * alphabet.length)]).join('')
    assert.equal(thai(source), plain(source), JSON.stringify(source))
  }
}

const marks = ['*', '*', '**', '**', '***', '_', '__']
const others = ['a', 'b', '1', ' ', '\n', '\t', '.', ':', '"', '(', ')', '[', ']', '`', '\\', '~', '“', '”', '฿', 'é', '中', '。', '⭐', '🌟', 'ລ', 'ក', '\u200B', '\u00A0', '&amp;']

test('random text without Thai is unchanged', () => {
  unchanged([...marks, ...others])
})

test('random text with Thai that touches no mark is unchanged', () => {
  unchanged([...marks, ...others, 'aกa', '(ที่)', ' ไทย ', '"ๆ"'])
})

test('random Thai text with only `_` is unchanged', () => {
  unchanged([...others, '_', '_', '__', '___', 'ก', 'ที่', 'ๆ', 'ฯ'])
})
