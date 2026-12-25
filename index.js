/**
 * Local DSH host plugin: expose the packaged K-Dense skills through the native
 * DSH skill registry. No external packages, tools, or background services are
 * required at runtime.
 */
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'paper-skills-kdense'
const INVOCATION = Object.freeze({ modelInvocable: true, userInvocable: true })
const catalog = JSON.parse(readFileSync(new URL('./assets/catalog.json', import.meta.url), 'utf8'))
const HOST_NOTE_URL = new URL('./assets/DSH_HOST_NOTE.md', import.meta.url)

if (!Array.isArray(catalog.skills) || catalog.skills.length !== 2) {
  throw new Error('[paper-skills] assets/catalog.json must list exactly two skills')
}

function frontmatterBody(source, name) {
  const match = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/.exec(source)
  if (!match) throw new Error(`[paper-skills] ${name}: missing YAML frontmatter`)
  return source.slice(match[0].length).trimStart()
}

const entries = catalog.skills.map((entry) => {
  const directory = fileURLToPath(new URL(`./${entry.relativeDirectory}/`, import.meta.url))
  return Object.freeze({
    name: entry.name,
    description: entry.description,
    directory,
    file: join(directory, 'SKILL.md'),
    metadata: Object.freeze({
      version: entry.version,
      lastReviewed: entry.lastReviewed,
      upstreamAuthor: 'K-Dense Inc.',
    }),
    candidate: Object.freeze({
      name: entry.name,
      description: entry.description,
      invocation: INVOCATION,
      source: 'bundled',
      provider: PROVIDER_NAME,
      resourceBase: Object.freeze({ kind: 'directory', path: directory }),
      rank: 600,
      locator: entry.name,
      metadata: Object.freeze({
        version: entry.version,
        lastReviewed: entry.lastReviewed,
        upstreamAuthor: 'K-Dense Inc.',
      }),
    }),
  })
})

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve(entries.map((entry) => entry.candidate)),
  async get(candidate) {
    const entry = entries.find((item) => item.name === candidate.name)
    if (!entry) return undefined
    const upstreamBody = frontmatterBody(await readFile(entry.file, 'utf8'), entry.name)
    const content = entry.name === 'paper-lookup'
      ? `${(await readFile(HOST_NOTE_URL, 'utf8')).trim()}\n\n---\n\n${upstreamBody}`
      : upstreamBody
    return {
      name: entry.name,
      description: entry.description,
      invocation: INVOCATION,
      source: 'bundled',
      provider: PROVIDER_NAME,
      resourceBase: entry.candidate.resourceBase,
      path: entry.file,
      metadata: entry.metadata,
      content,
    }
  },
}

/** Cordis plugin name. */
export const name = 'paper-skills'
/** DSH service required to contribute the two skills. */
export const inject = ['skills']

/** Register the packaged skills as a native DSH skill provider. */
export function apply(ctx) {
  return ctx.skills.registerProvider(() => provider)
}
