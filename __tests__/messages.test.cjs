const { test } = require('node:test')
const assert = require('node:assert/strict')
process.env.GITHUB_REPOSITORY = 'mindylog/slack-action'
const clients = require('../.test-build/clients')
const { createThreadMainMessageSurface } = require('../.test-build/messages')

async function render(messages) {
  const commits = messages.map(message => ({ commit: { message } }))
  clients.getOctoClient = () => ({
    rest: {
      repos: { compareCommitsWithBasehead: async () => ({ data: { commits } }) }
    }
  })
  const { blocks } = await createThreadMainMessageSurface({
    phase: 'start',
    group_id: '123',
    channel_id: 'C123',
    before_ref: 'abc',
    service_name: 'test',
    environment: 'dev'
  })
  assert.ok(blocks.length <= 50)
  const sections = blocks.slice(1).map(block => block.text.text)
  assert.ok(sections.every(text => text.length > 0 && text.length <= 3000))
  return sections
}

test('includes the mention and bullets in the 3000 character limit', async () => {
  const prefix = '<!subteam^123>\n• '
  const exact = '가'.repeat(3000 - prefix.length)
  assert.deepEqual(await render([exact, '다음']), [prefix + exact, '• 다음'])
  assert.deepEqual(await render([exact + '나']), [
    '<!subteam^123>',
    '• ' + exact + '나'
  ])
})

test('truncates oversized commits without splitting emoji', async () => {
  const body = 'a'.repeat(2996)
  assert.deepEqual(await render([body + '🚀abc']), [
    '<!subteam^123>',
    '• ' + body + '…'
  ])
})

test('reports omitted messages within the block limit', async () => {
  const messages = Array.from({ length: 60 }, (_, i) => i + 'x'.repeat(2000))
  assert.equal((await render(messages)).at(-1), '외 커밋 메시지 12개 생략')
})
