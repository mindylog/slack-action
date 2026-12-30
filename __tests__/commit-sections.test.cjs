const { test } = require('node:test')
const assert = require('node:assert/strict')
const { commitSections } = require('./runner/commit-sections')

test('includes the mention and bullets in the 3000 character limit', () => {
  const prefix = '<!subteam^123>\n• '
  const exact = '가'.repeat(3000 - prefix.length)
  assert.deepEqual(commitSections('123', [exact, '다음']), [
    prefix + exact,
    '• 다음'
  ])
  assert.deepEqual(commitSections('123', [exact + '나']), [
    '<!subteam^123>',
    '• ' + exact + '나'
  ])
})

test('truncates oversized commits without splitting emoji', () => {
  const body = 'a'.repeat(2996)
  assert.deepEqual(commitSections('123', [body + '🚀abc']), [
    '<!subteam^123>',
    '• ' + body + '…'
  ])
})

test('reports omitted messages within the block limit', () => {
  const messages = Array.from({ length: 60 }, (_, i) => i + 'x'.repeat(2000))
  const sections = commitSections('123', messages)
  assert.ok(sections.length + 1 <= 50)
  assert.equal(sections.at(-1), '외 커밋 메시지 12개 생략')
})
