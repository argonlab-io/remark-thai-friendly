import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'
import { remark } from 'remark'
import remarkThaiFriendly from 'remark-thai-friendly'
import { html, normalize, setups } from './helpers.js'

/** `[…]` marks what must be bold, or italic when `*` is used. */
const reported = [
  ['ไพ่ **The Star (กลับหัว)**บอกว่า', 'ไพ่ [The Star (กลับหัว)]บอกว่า'],
  ['ไพ่**"ดวงดาว"**บอกว่า', 'ไพ่["ดวงดาว"]บอกว่า'],
  ['**อดีต:**คุณเคย', '[อดีต:]คุณเคย'],
  ['**ก (ข)**และ**ค (ง)**ค่ะ', '[ก (ข)]และ[ค (ง)]ค่ะ']
]

const neighbours = [
  // English and digits
  ['ใช้**React**ได้', 'ใช้[React]ได้'],
  ['ใช้**React (v19)**ได้', 'ใช้[React (v19)]ได้'],
  ['React**(ไลบรารี)**ใช้', 'React**(ไลบรารี)**ใช้'], // an English letter outside, `(` inside: CommonMark
  ['ลด**50%**ทันที', 'ลด[50%]ทันที'],
  ['ราคา**฿100**บาท', 'ราคา[฿100]บาท'],
  ['ราคา**100฿**ต่อชิ้น', 'ราคา[100฿]ต่อชิ้น'],
  ['ข้อ**๑.**เปิด', 'ข้อ[๑.]เปิด'],
  // Emoji: one code unit, a surrogate pair, a variation selector, a joined one
  ['ไพ่**⭐ดาว⭐**ดี', 'ไพ่[⭐ดาว⭐]ดี'],
  ['ไพ่**🌟ดาว🌟**ดี', 'ไพ่[🌟ดาว🌟]ดี'],
  ['**ระวัง ⚠️**ร้อน', '[ระวัง ⚠️]ร้อน'],
  ['**ทีม 👩‍💻**เก่ง', '[ทีม 👩‍💻]เก่ง'],
  // Quotes and brackets
  ['เขาว่า**“ดี”**มาก', 'เขาว่า[“ดี”]มาก'],
  ["เขาว่า**'ดี'**มาก", "เขาว่า['ดี']มาก"],
  ['ดู**«ดี»**มาก', 'ดู[«ดี»]มาก'],
  ['ดู**[ดี]**มาก', 'ดู[[ดี]]มาก'],
  ['ดู**{ดี}**มาก', 'ดู[{ดี}]มาก'],
  ['(**ดี!**)', '([ดี!])'],
  ['(**ดี!**มาก)', '([ดี!]มาก)'],
  // ๆ, ฯ and Thai punctuation
  ['**เร็ว ๆ**นี้', '[เร็ว ๆ]นี้'],
  ['**(เร็ว)**ๆ', '[(เร็ว)]ๆ'],
  ['**กรุงเทพฯ**เมือง', '[กรุงเทพฯ]เมือง'],
  ['**(กรุงเทพ)**ฯลฯ', '[(กรุงเทพ)]ฯลฯ'],
  ['**จบ๚**end', '[จบ๚]end'],
  // Vowel and tone marks on either side
  ['นี้**"ดี"**เป็น', 'นี้["ดี"]เป็น'],
  ['ที่**"ดี"**ไป', 'ที่["ดี"]ไป'],
  ['**ดี!**\u0E34', '[ดี!]\u0E34']
]

const expected = (marked, tag) => {
  // The outermost brackets are the marks, so `[[ดี]]` keeps one pair.
  const open = marked.indexOf('[')
  if (open === -1) return `<p>${marked}</p>`
  if (marked.includes('[[')) {
    return `<p>${marked.replace('[[', `<${tag}>[`).replace(']]', `]</${tag}>`)}</p>`
  }
  return `<p>${marked.replaceAll('[', `<${tag}>`).replaceAll(']', `</${tag}>`)}</p>`
}

for (const [name, render] of Object.entries(setups)) {
  const check = (source, result) => assert.equal(normalize(render(source)), result, source)

  describe(name, () => {
    for (const [source, marked] of reported) {
      // The space goes after each closing mark, so before what follows it.
      const spaced = [
        source.replace(/(\*\*.+?\*\*)(?=\S)/g, '$1 '),
        marked.replaceAll(']', '] ')
      ]
      for (const [s, m] of [[source, marked], spaced]) {
        test(s, () => check(s, expected(m, 'strong')))
        const single = s.replaceAll('**', '*')
        test(single, () => check(single, expected(m, 'em')))
      }
    }

    for (const [source, marked] of neighbours) {
      test(source, () => {
        check(source, expected(marked, 'strong'))
        check(
          source.replaceAll('**', '*'),
          expected(marked.replaceAll('**', '*'), 'em')
        )
      })
    }

    test('nested', () => {
      check('***ก (ข)***ค', '<p><em><strong>ก (ข)</strong></em>ค</p>')
      check('*ก **ข:**ค!*ง', '<p><em>ก <strong>ข:</strong>ค!</em>ง</p>')
      check('**ก *"ข"*ค!**ง', '<p><strong>ก <em>"ข"</em>ค!</strong>ง</p>')
      check('**ก (**ข**) ค**', '<p><strong>ก (<strong>ข</strong>) ค</strong></p>')
      check('*ก (*ข*) ค*', '<p><em>ก (<em>ข</em>) ค</em></p>')
      check('**_อดีต:_**คุณ', '<p><strong><em>อดีต:</em></strong>คุณ</p>')
    })

    test('around other inline Markdown', () => {
      check('ดู**`ก`**ข', '<p>ดู<strong><code>ก</code></strong>ข</p>')
      check('ดู**[ก](/ข)**ค', '<p>ดู<strong><a href="/%E0%B8%82">ก</a></strong>ค</p>')
      check('# **ก:**ข', '<h1><strong>ก:</strong>ข</h1>')
    })

    test('stays literal', () => {
      check('2 * 3 * 4', '<p>2 * 3 * 4</p>')
      check('\\*\\*', '<p>**</p>')
      check('\\*\\*ก:\\*\\*ข', '<p>**ก:**ข</p>')
      check('ก * ข * ค', '<p>ก * ข * ค</p>')
      check('ก ** ข ** ค', '<p>ก ** ข ** ค</p>')
      check('**ก: **ข', '<p>**ก: **ข</p>')
      check('`**ก:**ข`', '<p><code>**ก:**ข</code></p>')
      check('**ก:**100', '<p>**ก:**100</p>') // no Thai next to the closing mark
      check('__ก:__ข', '<p>__ก:__ข</p>')
    })
  })
}

test('line endings count as spaces', () => {
  assert.equal(html('**ก:**\nข', remarkThaiFriendly), '<p><strong>ก:</strong>\nข</p>')
  assert.equal(html('**ก:\n**ข', remarkThaiFriendly), '<p>**ก:\n**ข</p>')
})

test('gfm still works', () => {
  for (const plugins of [[remarkGfm, remarkThaiFriendly], [remarkThaiFriendly, remarkGfm]]) {
    assert.equal(html('~~ก~~ **ข:**ค', ...plugins), '<p><del>ก</del> <strong>ข:</strong>ค</p>')
    assert.equal(html('**~~ก~~**ข', ...plugins), '<p><strong><del>ก</del></strong>ข</p>')
    assert.match(html('| ก |\n| - |\n| **ข:**ค |', ...plugins), /<td><strong>ข:<\/strong>ค<\/td>/)
  }
})

test('remark-cjk-friendly still works', () => {
  for (const source of ['**中文。**中文', '한국어**(괄호)**는', '__中文。__中文']) {
    const alone = html(source, remarkCjkFriendly)
    assert.equal(html(source, remarkCjkFriendly, remarkThaiFriendly), alone)
    assert.equal(html(source, remarkThaiFriendly, remarkCjkFriendly), alone)
  }
  assert.match(html('**中文。**中文', remarkCjkFriendly, remarkThaiFriendly), /<strong>/)
})

test('Markdown written back by remark still renders the same', () => {
  for (const [source] of reported) {
    const written = String(remark().use(remarkThaiFriendly).processSync(source))
    assert.equal(html(written, remarkThaiFriendly), html(source, remarkThaiFriendly))
  }
})
