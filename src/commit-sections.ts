import { Md } from 'slack-block-builder'

const SECTION_LIMIT = 3000
// Reserve one of Slack's 50 blocks for the divider and one for an overflow notice.
const MAX_COMMIT_SECTIONS = 48

export function commitSections(groupId: string, messages: string[]): string[] {
  const sections: string[] = []
  let current = Md.group(groupId)

  for (const [index, message] of messages.entries()) {
    const bullet = Md.listBullet([message])
    if (current.length + 1 + bullet.length <= SECTION_LIMIT) {
      current += `\n${bullet}`
      continue
    }

    sections.push(current)
    if (sections.length === MAX_COMMIT_SECTIONS) {
      return [...sections, `외 커밋 메시지 ${messages.length - index}개 생략`]
    }

    current = truncateBullet(bullet)
  }
  return [...sections, current]
}

function truncateBullet(bullet: string): string {
  if (bullet.length <= SECTION_LIMIT) return bullet

  // Leave room for the ellipsis and drop any incomplete surrogate pair.
  const prefix = bullet.slice(0, SECTION_LIMIT - 1)
  return prefix.replace(/[\uD800-\uDBFF]$/, '') + '…'
}
