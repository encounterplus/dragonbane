// The app's op cases (EncounterPlusTests/Fixtures/model-ops.json) run against the SDK's copy of
// the checks, so the two stay in step. Run from the system folder:
//   node --test tests/model-ops.test.mjs
// MODEL_OPS points at the fixture; by default the app's working copy next to this machine's code.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import vm from 'node:vm'

const fixturePath = process.env.MODEL_OPS ?? `${homedir()}/code/ios/EncounterPlus/EncounterPlusTests/Fixtures/model-ops.json`
const source = readFileSync(process.env.EP_JS ?? new URL('../scripts/ep.js', import.meta.url), 'utf8')

const plain = (value) => JSON.parse(JSON.stringify(value))

/** The canonical JSON of a value: keys sorted, as the app's test compares it. */
function canonical(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonical).join(',')}]`
  }
  if (value !== null && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value)
}

function loadEP() {
  const context = {
    console, structuredClone, setTimeout, clearTimeout, URLSearchParams, URL, Promise, EventTarget, Event, CustomEvent,
    location: { search: '', href: 'http://localhost/', protocol: 'http:' },
    document: { documentElement: { dataset: {} }, getElementById: () => null, querySelectorAll: () => [] }
  }
  context.window = context
  // the window the app's web views deliver events to; nothing is delivered here
  context.addEventListener = () => {}
  vm.createContext(context)
  vm.runInContext(source, context)
  return context.EP
}

const fixture = existsSync(fixturePath) ? JSON.parse(readFileSync(fixturePath, 'utf8')) : null

test('the fixture is there', { skip: fixture ? false : `no fixture at ${fixturePath}` }, () => {
  assert.ok(fixture.cases.length > 70)
})

if (fixture) {
  const { Schema, OpError } = loadEP()._internal
  const schema = new Schema(fixture.runtime)

  for (const testCase of fixture.cases) {
    test(testCase.name, () => {
      let made = 0
      const data = structuredClone(testCase.data ?? fixture.data)
      try {
        const result = schema.applying(data, structuredClone(testCase.ops), { sources: fixture.sources, makeId: () => `new${++made}` })
        assert.ok(testCase.result, `expected an error, got ${canonical(plain(result))}`)
        assert.equal(canonical(plain(result)), canonical(testCase.result))
      } catch (error) {
        if (!(error instanceof OpError)) {
          throw error
        }
        assert.ok(testCase.error, `unexpected error: ${error.message}`)
        assert.equal(error.index, testCase.error.index)
        assert.deepEqual(plain(error.issues.map((issue) => `${issue.code} ${issue.path}`)), testCase.error.issues.map((issue) => `${issue.code} ${issue.path}`))
      }
    })
  }

  test('client checks: undeclared and read-only paths are not writable', () => {
    assert.equal(schema.isWritable('data.hp.current'), true)
    assert.equal(schema.isWritable('data.hp.temporary'), false)
    assert.equal(schema.isWritable('data.items[rope].id'), false)
    assert.equal(schema.isWritable('data.conditions.dazed'), true)
    assert.equal(schema.isWritable('data.conditions.angry'), false)
    assert.equal(schema.isWritable('name'), false)
  })
}
