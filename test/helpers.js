import { micromark } from 'micromark'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Markdown from 'react-markdown'
import rehypeStringify from 'rehype-stringify'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkThaiFriendly from 'remark-thai-friendly'

export const html = (source, ...plugins) =>
  String(remark().use(plugins).use(remarkRehype).use(rehypeStringify).processSync(source))

const react = (source, ...remarkPlugins) =>
  renderToStaticMarkup(createElement(Markdown, { remarkPlugins }, source))

/** Every setup the plugin promises to work in. */
export const setups = {
  remark: (s) => html(s, remarkThaiFriendly),
  'remark, gfm first': (s) => html(s, remarkGfm, remarkThaiFriendly),
  'remark, gfm last': (s) => html(s, remarkThaiFriendly, remarkGfm),
  'remark, cjk first': (s) => html(s, remarkCjkFriendly, remarkThaiFriendly),
  'remark, cjk last': (s) => html(s, remarkThaiFriendly, remarkCjkFriendly),
  'react-markdown': (s) => react(s, remarkThaiFriendly),
  'react-markdown, gfm and cjk first': (s) =>
    react(s, remarkGfm, remarkCjkFriendly, remarkThaiFriendly),
  'react-markdown, gfm and cjk last': (s) =>
    react(s, remarkThaiFriendly, remarkGfm, remarkCjkFriendly)
}

/** React escapes quotes in text, which means the same. */
export const normalize = (s) => s.replaceAll('&quot;', '"').replaceAll('&#x27;', "'")

const data = {}
remarkThaiFriendly.call({ data: () => data })

/** micromark alone, so nothing between the parser and the HTML can hide a change. */
export const plain = (source) => micromark(source, { allowDangerousHtml: true, allowDangerousProtocol: true })
export const thai = (source) =>
  micromark(source, {
    allowDangerousHtml: true,
    allowDangerousProtocol: true,
    extensions: data.micromarkExtensions
  })
