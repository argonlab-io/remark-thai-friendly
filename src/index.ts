import type {
  Code,
  Construct,
  Extension,
  Resolver,
  TokenizeContext,
  Tokenizer
} from 'micromark-util-types'

const asterisk = 42
const underscore = 95

const thai = /\p{Script=Thai}/u
const openingBracket = /\p{Ps}/u
const closingBracket = /\p{Pe}/u

/** micromark uses `null` for the end and negative numbers for tabs and line endings. */
function isSpace(code: Code): boolean {
  return code === null || code < 0 || /\s/.test(String.fromCharCode(code))
}

/**
 * Every Thai character and every bracket tested here fits in one UTF-16 code
 * unit, so half of a surrogate pair simply doesn't match.
 */
function is(pattern: RegExp, code: Code): boolean {
  return code !== null && code >= 0 && pattern.test(String.fromCharCode(code))
}

/**
 * The construct that would have handled the marker without this plugin:
 * micromark's own, or the one from an extension such as remark-cjk-friendly.
 */
function original(context: TokenizeContext, marker: number): Construct {
  const list = [context.parser.constructs.text[marker] ?? []].flat()
  const construct = list.find((d) => d.name === 'attention')
  if (!construct) {
    throw new Error('remark-thai-friendly: this micromark version is not supported')
  }
  return construct
}

const resolveAll =
  (marker: number): Resolver =>
  (events, context) =>
    original(context, marker).resolveAll?.(events, context) ?? events

const tokenizeAsterisk: Tokenizer = function (effects, ok, nok) {
  const previous = this.previous

  return original(this, asterisk).tokenize.call(
    this,
    effects,
    (next) => {
      const token = this.events.at(-1)?.[1]

      if (
        token?.type === 'attentionSequence' &&
        (is(thai, previous) || is(thai, next)) &&
        !isSpace(previous) &&
        !isSpace(next)
      ) {
        // Nothing useful closes right after `(` or opens right before `)`.
        // Skipping those keeps nesting such as `**ก (**ข**) ค**` intact.
        if (!is(closingBracket, next)) token._open = true
        if (!is(openingBracket, previous)) token._close = true
      }

      return ok(next)
    },
    nok
  )
}

const tokenizeUnderscore: Tokenizer = function (effects, ok, nok) {
  return original(this, underscore).tokenize.call(this, effects, ok, nok)
}

/**
 * Extensions added later win, so another extension that handles `*` could
 * hide this one. Disabling `attention` by name and calling it from here makes
 * the order irrelevant. That also turns off `_`, which is passed on unchanged.
 */
const extension: Extension = {
  disable: { null: ['attention'] },
  text: {
    [asterisk]: {
      name: 'thaiFriendlyAsterisk',
      tokenize: tokenizeAsterisk,
      resolveAll: resolveAll(asterisk)
    },
    [underscore]: {
      name: 'thaiFriendlyUnderscore',
      tokenize: tokenizeUnderscore,
      resolveAll: resolveAll(underscore)
    }
  }
}

/** The part of a unified processor that this plugin uses. */
export interface ProcessorLike {
  data(): object
}

/** remark plugin that makes `*` and `**` work next to Thai text. */
export default function remarkThaiFriendly(this: ProcessorLike): undefined {
  const data = this.data() as { micromarkExtensions?: unknown[] }
  ;(data.micromarkExtensions ??= []).push(extension)
}
