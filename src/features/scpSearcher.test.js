const { test } = require('node:test')
const assert = require('node:assert/strict')
const { parseScpPage } = require('./scpSearcher')

const page = (content) => `<html><body><p>Site menu</p><div id="page-content">${content}</div><p>Footer</p></body></html>`

test('the description joins the paragraphs of the page content, without the item number', () => {
  const html = page('<p><strong>Item #:</strong> SCP-173</p><p>Moved to <em>Site-19</em> &amp; locked.</p><div><p>Second.</p></div>')

  assert.equal(parseScpPage(html).description, 'Moved to Site-19 & locked.\n\nSecond.\n\n')
})

test('only the first four paragraphs are read', () => {
  const html = page('<p>Item #: SCP-2</p><p>a</p><p>b</p><p>c</p><p>d</p>')

  assert.equal(parseScpPage(html).description, 'a\n\nb\n\nc\n\n')
})

test('the caption of the picture is not part of the description', () => {
  const html = page('<div class="scp-image-block block-right"><img src="https://x.test/1.jpg"><div class="scp-image-caption"><p>Caption</p></div></div><p>Text</p>')

  assert.deepEqual(parseScpPage(html), { image: 'https://x.test/1.jpg', description: 'Text\n\n' })
})

test('pictures outside an SCP picture block are ignored', () => {
  assert.equal(parseScpPage(page('<img src="https://x.test/logo.png"><p>Text</p>')).image, undefined)
})

test('a long description is cut to 300 characters', () => {
  const { description } = parseScpPage(page(`<p>${'x'.repeat(400)}</p>`))

  assert.equal(description, 'x'.repeat(297) + '...')
})

test('a page without content gives an empty description', () => {
  assert.deepEqual(parseScpPage('<html><body><p>Hi</p></body></html>'), { image: undefined, description: '' })
})
