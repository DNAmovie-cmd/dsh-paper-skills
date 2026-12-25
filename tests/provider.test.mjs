import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
const plugin = await import(pathToFileURL(join(packageDir, pkg.exports['.'])).href)

test('package metadata defines one public DSH host bundle', () => {
  assert.equal(pkg.name, 'dsh-paper-skills')
  assert.equal(pkg.private, undefined)
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.match(pkg.repository.url, /github\.com\/DNAmovie-cmd\/dsh-paper-skills/)
  assert(existsSync(join(packageDir, 'README.md')))
  assert(existsSync(join(packageDir, 'LICENSE')))
  assert(existsSync(join(packageDir, 'LICENSE-KDENSE.md')))
  assert(existsSync(join(packageDir, pkg.exports['./icon'])))
  assert(readFileSync(join(packageDir, 'cordis.patch.yml'), 'utf8').includes("name: 'dsh-paper-skills'"))
})

test('native provider registers exactly the two packaged skills', async () => {
  assert.equal(plugin.name, 'paper-skills')
  assert.deepEqual(plugin.inject, ['skills'])
  assert.equal(typeof plugin.apply, 'function')
  let createProvider
  let disposeCalls = 0
  const ctx = {
    skills: {
      registerProvider(factory) {
        createProvider = factory
        return () => { disposeCalls += 1 }
      },
    },
  }
  const dispose = plugin.apply(ctx)
  assert.equal(typeof dispose, 'function')
  assert.equal(typeof createProvider, 'function')
  const provider = createProvider({ signal: new AbortController().signal, invalidate() {} })
  assert.equal(provider.name, 'paper-skills-kdense')
  const candidates = await provider.list({ cwd: packageDir })
  assert.deepEqual(candidates.map((candidate) => candidate.name), ['citation-management', 'paper-lookup'])
  for (const candidate of candidates) {
    assert.equal(candidate.provider, provider.name)
    assert.equal(candidate.source, 'bundled')
    assert.equal(candidate.rank, 600)
    assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
    assert.equal(candidate.resourceBase.kind, 'directory')
    assert(candidate.resourceBase.path.startsWith(packageDir + sep))
    for (const name of ['SKILL.md', 'scripts', 'references']) {
      assert(existsSync(join(candidate.resourceBase.path, name)), `${candidate.name} is missing ${name}`)
    }
  }
  assert.equal(disposeCalls, 0)
  dispose()
  assert.equal(disposeCalls, 1)
})

test('public skill bodies strip frontmatter and keep resources reachable', async () => {
  let factory
  plugin.apply({ skills: { registerProvider(f) { factory = f } } })
  const provider = factory({ signal: new AbortController().signal, invalidate() {} })
  const candidates = await provider.list({ cwd: packageDir })
  for (const candidate of candidates) {
    const definition = await provider.get(candidate, { cwd: packageDir })
    assert.equal(definition.name, candidate.name)
    assert.equal(definition.provider, 'paper-skills-kdense')
    assert.equal(definition.resourceBase.path, candidate.resourceBase.path)
    assert(definition.content.startsWith('# '))
    assert(!definition.content.includes('allowed-tools:'))
    assert(definition.content.includes('scripts/'))
    assert.equal(definition.path, join(candidate.resourceBase.path, 'SKILL.md'))
  }
  const paper = await provider.get(candidates[1], { cwd: packageDir })
  const citation = await provider.get(candidates[0], { cwd: packageDir })
  assert(paper.content.startsWith('# DSH host note (local adapter, not upstream text)'))
  assert(paper.content.includes('# Paper Lookup'))
  assert(!citation.content.includes('DSH host note'))
  assert.equal(await provider.get({ name: 'not-a-skill' }), undefined)
})

test('locale metadata is complete and has no broken preview reference', () => {
  for (const locale of ['en', 'zh']) {
    const { meta } = JSON.parse(readFileSync(join(packageDir, 'locale', `${locale}.json`), 'utf8'))
    assert(meta.title.length > 0)
    assert(meta.description.length > 40)
    assert.equal(meta.detail, undefined)
  }
})

