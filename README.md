# remark-thai-friendly

[ภาษาไทย](#ภาษาไทย) | [English](#english)

## ภาษาไทย

ปลั๊กอิน [remark](https://github.com/remarkjs/remark) ที่ทำให้ตัวหนาและตัวเอียงใน Markdown ใช้กับข้อความภาษาไทยได้

ตามกฎของ CommonMark `**` จะปิดตัวหนาไม่ได้ ถ้าข้างหน้าเป็นเครื่องหมายวรรคตอนและข้างหลังเป็นตัวอักษรที่เขียนติดกัน
ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงมักเห็นดอกจันค้างอยู่ในข้อความ

| Markdown | ก่อนใช้ | หลังใช้ |
| --- | --- | --- |
| `ไพ่ **The Star (กลับหัว)**บอกว่า` | ไพ่ \*\*The Star (กลับหัว)\*\*บอกว่า | ไพ่ <strong>The Star (กลับหัว)</strong>บอกว่า |
| `ไพ่**"ดวงดาว"**บอกว่า` | ไพ่\*\*"ดวงดาว"\*\*บอกว่า | ไพ่<strong>"ดวงดาว"</strong>บอกว่า |
| `**อดีต:**คุณเคย` | \*\*อดีต:\*\*คุณเคย | <strong>อดีต:</strong>คุณเคย |
| `**ก (ข)**และ**ค (ง)**ค่ะ` | \*\*ก (ข)<strong>และ</strong>ค (ง)\*\*ค่ะ | <strong>ก (ข)</strong>และ<strong>ค (ง)</strong>ค่ะ |

### ติดตั้ง

```sh
npm install remark-thai-friendly
```

ใช้กับ react-markdown:

```jsx
import Markdown from 'react-markdown'
import remarkThaiFriendly from 'remark-thai-friendly'

<Markdown remarkPlugins={[remarkThaiFriendly]}>{'**อดีต:**คุณเคย'}</Markdown>
```

ใช้กับ remark:

```js
import { remark } from 'remark'
import remarkThaiFriendly from 'remark-thai-friendly'

remark().use(remarkThaiFriendly)
```

ใช้ร่วมกับ remark-gfm และ remark-cjk-friendly ได้ จะใส่ก่อนหรือหลังก็ได้

### กฎที่เปลี่ยน

ถ้าตัวอักษรที่ติดกับ `*` หรือ `**` ด้านใดด้านหนึ่งเป็นอักษรไทย (รวมสระ วรรณยุกต์ ๆ และ ฯ)
เครื่องหมายวรรคตอนอีกด้านจะไม่ขวางการเปิดหรือปิดอีกต่อไป นอกนั้นเหมือน CommonMark ทุกอย่าง

### ข้อจำกัด

- `**ราคา:**100` ยังไม่เป็นตัวหนา เพราะตัวที่ติดกับ `**` ตัวปิดคือ `:` กับ `1` ไม่ใช่อักษรไทย ให้เว้นวรรคหลัง `**`
- `_` และ `~~` ไม่เปลี่ยน
- ตัวหนาซ้อนในตัวหนาที่อยู่ในเครื่องหมายคำพูด เช่น `**เขาว่า "**ก**" ข**` จะถูกอ่านเป็นตัวหนาสองช่วง
- ถ้าใช้ remark เขียน Markdown กลับออกมา อักษรที่ตามหลังตัวหนาอาจกลายเป็นรหัส เช่น `&#xE04;` แต่ยังแสดงผลถูกต้อง

## English

A [remark](https://github.com/remarkjs/remark) plugin that makes Markdown bold and italics work in Thai text.

In CommonMark, `**` can't close when it comes right after punctuation and right before a letter.
Thai has no spaces between words, so readers often see raw asterisks.

| Markdown | Before | After |
| --- | --- | --- |
| `ไพ่ **The Star (กลับหัว)**บอกว่า` | ไพ่ \*\*The Star (กลับหัว)\*\*บอกว่า | ไพ่ <strong>The Star (กลับหัว)</strong>บอกว่า |
| `ไพ่**"ดวงดาว"**บอกว่า` | ไพ่\*\*"ดวงดาว"\*\*บอกว่า | ไพ่<strong>"ดวงดาว"</strong>บอกว่า |
| `**อดีต:**คุณเคย` | \*\*อดีต:\*\*คุณเคย | <strong>อดีต:</strong>คุณเคย |
| `**ก (ข)**และ**ค (ง)**ค่ะ` | \*\*ก (ข)<strong>และ</strong>ค (ง)\*\*ค่ะ | <strong>ก (ข)</strong>และ<strong>ค (ง)</strong>ค่ะ |

### Install

```sh
npm install remark-thai-friendly
```

With react-markdown:

```jsx
import Markdown from 'react-markdown'
import remarkThaiFriendly from 'remark-thai-friendly'

<Markdown remarkPlugins={[remarkThaiFriendly]}>{'**อดีต:**คุณเคย'}</Markdown>
```

With remark:

```js
import { remark } from 'remark'
import remarkThaiFriendly from 'remark-thai-friendly'

remark().use(remarkThaiFriendly)
```

It works together with remark-gfm and remark-cjk-friendly, in any order.
It has no dependencies, includes TypeScript types and is ESM only.
It needs micromark 4, which comes with remark 15 and react-markdown 9 or later.

### What changes

When the character on either side of `*` or `**` is Thai (vowels, tone marks, ๆ and ฯ included),
punctuation on the other side no longer stops the mark from opening or closing.
Everything else parses exactly as in CommonMark. The tests check this with every example in the
CommonMark spec and with random text.

### Limits

- `**ราคา:**100` still isn't bold: the closing `**` sits between `:` and `1`, and neither is Thai.
  Add a space after the `**`.
- `_` and `~~` are unchanged.
- Bold inside bold right after a quotation mark, such as `**เขาว่า "**ก**" ข**`, becomes two bold parts.
- When remark writes Markdown back out, the letter after bold text can become a code such as `&#xE04;`.
  It still renders correctly.

### Credit

The idea comes from [markdown-cjk-friendly](https://github.com/tats-u/markdown-cjk-friendly), which does this
for Chinese, Japanese and Korean. No code was copied from it.

## License

[MIT](LICENSE)
