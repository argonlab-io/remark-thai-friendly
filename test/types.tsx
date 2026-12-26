// Only type-checked: the plugin must fit every place people pass it to.
import Markdown from 'react-markdown'
import { remark } from 'remark'
import type { Plugin } from 'unified'
import remarkThaiFriendly from 'remark-thai-friendly'

remark().use(remarkThaiFriendly)
remark().use([remarkThaiFriendly])

export const plugin: Plugin = remarkThaiFriendly
export const element = <Markdown remarkPlugins={[remarkThaiFriendly]}>**อดีต:**คุณเคย</Markdown>
