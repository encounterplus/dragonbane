// Tests of the sheet SDK (scripts/ep.js) against a fake app behind the message handler.
// Run from the system folder: node --test tests/ep.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected)
const source = readFileSync(process.env.EP_JS ?? new URL("../scripts/ep.js", import.meta.url), "utf8")
const uiSource = readFileSync(new URL("../scripts/ep-ui.js", import.meta.url), "utf8")

const library = [
  { id: 'i1', name: 'Axe', kind: 'Item', reference: '/item/axe', data: { damage: '2d6', price: 10 } },
  { id: 'i2', name: 'Rope', kind: 'Item', reference: '/item/rope', data: {} }
]

/**
 * Loads ep.js into a fresh context with a fake page and a fake app behind the message handler —
 * or, without `inApp`, a browser page with no connection, and with `socket` too, one the app's web
 * server serves, talking to the fake app through a web socket; `ui` loads ep-ui.js after it.
 * `seed` is the entity's first state, as the app sets it on the window.
 */
function load({ entity, refuse = () => null, derive = () => ({}), picks = [], schema = null, env = null, labels = null, inApp = true, socket = false, ui = false, seed = null } = {}) {
  const sent = []
  const app = { entity: structuredClone(entity), hold: false, held: [] }
  const context = {
    console, structuredClone, setTimeout, clearTimeout, URLSearchParams, URL, Promise,
    EventTarget, Event, CustomEvent,
    location: { search: '', href: 'encounterplus://local/x', protocol: 'encounterplus:', assign(url) { context.assigned = url } },
    fetch: async (address) => ({ ok: true, json: async () => structuredClone(address === '/labels.json' ? labels : schema) }),
    document: { documentElement: { dataset: { entityId: entity?.id } }, getElementById: () => null, querySelectorAll: () => [] },
    // the first state, as the app's web views set it before the page loads
    ...(seed ? { encounterplusStartingState: structuredClone(seed) } : {}),
  }
  context.window = context
  // the page's window, which the app delivers to as WebViewEntitySubscriber does
  const target = new EventTarget()
  context.addEventListener = target.addEventListener.bind(target)
  context.dispatchEvent = target.dispatchEvent.bind(target)
  const deliver = (event) => queueMicrotask(() => context.dispatchEvent(new CustomEvent('encounterplus:message', { detail: structuredClone(event) })))
  const answer = (event) => {
    const { name, requestId, data } = event
    if (name === 'subscribeEntity') {
      deliver({ name: 'entityUpdated', responseId: requestId, data: { id: data.id, api: 1, model: app.entity, derived: derive(app.entity), ...(schema ? { schema: '/schemas/hero.json?v=1' } : {}), ...(env ? { env } : {}), ...(labels ? { system: { labels: '/labels.json' } } : {}) } })
    } else if (name === 'updateEntity') {
      const refusal = refuse(data)
      if (refusal) {
        deliver({ name: 'requestFailed', responseId: requestId, data: { message: 'refused', errors: [refusal] } })
        return
      }
      for (const op of data.ops) {
        if (op.op === 'embed') {
          const entry = library.find((candidate) => candidate.reference === op.ref)
          const copy = { name: entry.name, reference: entry.reference }
          for (const key of op.keys) if (entry.data[key] !== undefined) copy[key] = entry.data[key]
          context.EP._internal.applyLocally(app.entity, { op: 'insert', path: op.path, value: copy, index: op.index })
        } else {
          context.EP._internal.applyLocally(app.entity, op)
        }
      }
      // the sender's state answers its update, as EntitySubscriptions sends it
      deliver({ name: 'entityUpdated', responseId: requestId, data: { id: data.id, ack: [data.batch], model: app.entity, derived: derive(app.entity) } })
    } else if (name === 'queryEntities') {
      const entities = library.filter((entry) => entry.kind === data.entity && entry.name.toLowerCase().includes((data.search ?? '').toLowerCase()))
      deliver({ name: 'entitiesQueried', responseId: requestId, data: { entities: entities.map(({ data, ...entry }) => entry) } })
    } else if (name === 'pickEntity') {
      deliver({ name: 'entityPicked', responseId: requestId, data: { entities: picks.map(({ data, ...entry }) => entry) } })
    } else if (name === 'createMessage') {
      // a /roll command becomes the roll, or a chat message saying it could not be read; the app
      // broadcasts it to every client and answers the request with it
      const [, formula, label] = data.content.match(/^\/roll (\S+)(?: \[(.*)\])?$/) ?? []
      const message = !formula || formula === 'banana'
        ? { id: 'm1', type: 'chat', creature: data.creature, content: 'Invalid expression' }
        : { id: 'm1', type: 'roll', creature: data.creature, content: { name: label, formula, result: 14, detail: '[14]' } }
      deliver({ name: 'messageCreated', data: message })
      deliver({ name: 'messageCreated', responseId: requestId, data: message })
    }
  }
  if (inApp) context.webkit = { messageHandlers: { API: { postMessage: async (text) => {
    const event = JSON.parse(text)
    sent.push(event)
    if (app.hold && event.name === 'updateEntity') app.held.push(event)
    else answer(event)
  } } } }
  if (socket) {
    context.location = { ...context.location, href: 'http://localhost/sheets/hero/', protocol: 'http:' }
    context.WebSocket = class extends EventTarget {
      constructor() {
        super()
        queueMicrotask(() => this.dispatchEvent(new Event('open')))
      }
      // the fake app answers on the window, which ep.js listens to as well as the socket
      send(text) {
        const event = JSON.parse(text)
        sent.push(event)
        answer(event)
      }
    }
  }
  app.release = () => { const held = app.held; app.held = []; held.forEach(answer) }
  app.push = (change) => { change(app.entity); deliver({ name: 'entityUpdated', data: { id: app.entity.id, model: app.entity, derived: derive(app.entity) } }) }
  vm.createContext(context)
  vm.runInContext(source, context)
  if (ui) vm.runInContext(uiSource, context)
  return { EP: context.EP, sent, app, context }
}

const hero = () => ({ id: 'h1', name: 'Brin', data: { hp: { current: 10, maximum: 12 }, weapons: [{ name: 'Dagger' }, { name: 'Bow', broken: false }], conditions: {} } })
const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

test('subscribe gets snapshots; get reads model, view and non-data paths', async () => {
  const { EP } = load({ entity: hero(), derive: () => ({ data: { hp: { ratio: 0.8 } } }) })
  const store = EP.entity
  const snapshots = []
  store.subscribe((snapshot) => snapshots.push(snapshot))
  await store.connect()
  assert.equal(snapshots[0].status, 'connecting')
  const last = snapshots.at(-1)
  assert.equal(last.status, 'connected')
  assert.ok(Object.isFrozen(last.model.data.hp))
  assert.equal(store.get('name'), 'Brin')
  assert.equal(store.get('data.hp.current'), 10)
  assert.equal(store.get('view.data.hp.ratio'), 0.8)
  assert.equal(store.get('data.weapons[1].name'), 'Bow')
  assert.equal(store.snapshot, store.snapshot)
})

test('set shows at once and resolves on the ack', async () => {
  const { EP, sent } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  const write = store.set('data.hp.current', 7)
  assert.equal(store.get('data.hp.current'), 7)
  assert.equal(store.snapshot.pending, 1)
  await write
  assert.equal(store.snapshot.pending, 0)
  assert.equal(store.get('data.hp.current'), 7)
  same(sent.at(-1).data.ops, [{ op: 'set', path: 'data.hp.current', value: 7 }])
})

test('writing a non-data path throws', () => {
  const { EP } = load({ entity: hero() })
  assert.throws(() => EP.entity.set('name', 'Bo'), /only data paths/)
})

test('update sends what the function changed, with guards for positional items', async () => {
  const { EP, sent } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  await store.update((data) => {
    data.hp.current = data.hp.maximum
    data.weapons[1].broken = true
    data.conditions.dazed = false
    delete data.hp.maximum
  })
  const ops = sent.at(-1).data.ops
  same(ops, [
    { op: 'test', path: 'data.weapons[1]', value: { name: 'Bow', broken: false } },
    { op: 'set', path: 'data.hp.current', value: 12 },
    { op: 'remove', path: 'data.hp.maximum' },
    { op: 'set', path: 'data.weapons[1].broken', value: true },
    { op: 'set', path: 'data.conditions.dazed', value: false }
  ])
  assert.equal(store.get('data.weapons[1].broken'), true)
})

test('update that changes nothing sends nothing', async () => {
  const { EP, sent } = load({ entity: hero() })
  await EP.entity.connect()
  const before = sent.length
  await EP.entity.update((data) => { data.hp.current = 10 })
  assert.equal(sent.length, before)
})

test('one batch at a time; a waiting set of the same path is replaced', async () => {
  const { EP, sent, app } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  app.hold = true
  const first = store.set('data.hp.current', 9)
  const second = store.set('data.hp.current', 8)
  const third = store.set('data.hp.current', 7)
  await tick()
  assert.equal(sent.filter((event) => event.name === 'updateEntity').length, 1)
  assert.equal(store.get('data.hp.current'), 7)
  assert.equal(store.snapshot.pending, 2)
  app.hold = false
  app.release()
  await Promise.all([first, second, third])
  const updates = sent.filter((event) => event.name === 'updateEntity')
  assert.equal(updates.length, 2)
  assert.equal(updates[1].data.ops[0].value, 7)
  assert.equal(store.get('data.hp.current'), 7)
  assert.equal(app.entity.data.hp.current, 7)
})

test('a refused batch is dropped, rejects and reports an error', async () => {
  const { EP } = load({ entity: hero(), refuse: () => ({ index: 0, path: 'data.hp.current', code: 'outOfRange', message: 'too high' }) })
  const store = EP.entity
  await store.connect()
  let reported = null
  store.addEventListener('error', (event) => { reported = event.detail.errors })
  await assert.rejects(store.set('data.hp.current', 99), (error) => error.name === 'EP.Error' && error.errors[0].code === 'outOfRange')
  assert.equal(store.get('data.hp.current'), 10)
  assert.equal(reported[0].message, 'too high')
})

test('changes made elsewhere arrive as state with changed paths', async () => {
  const { EP, app } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  const states = []
  store.addEventListener('state', (event) => states.push(event.detail))
  app.push((entity) => { entity.data.hp.current = 3 })
  await tick()
  assert.equal(store.get('data.hp.current'), 3)
  same(states.at(-1), { acknowledged: [], changed: true, paths: ['data.hp.current'] })
})

test('a waiting change stays over state from elsewhere', async () => {
  const { EP, app } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  app.hold = true
  const write = store.set('data.hp.current', 4)
  await tick()
  app.push((entity) => { entity.name = 'Brin the Bold' })
  await tick()
  assert.equal(store.get('name'), 'Brin the Bold')
  assert.equal(store.get('data.hp.current'), 4)
  app.hold = false
  app.release()
  await write
  assert.equal(store.get('data.hp.current'), 4)
})

test('roll and open go through links in the app', async () => {
  const { EP, context } = load({ entity: hero() })
  await EP.roll('1d20+2', { label: 'Awareness' })
  assert.equal(context.assigned, '/roll/1d20%2B2/Awareness')
  EP.open('/kin/elf')
  assert.equal(context.assigned, '/kin/elf')
})

test('roll in a browser is a request: the answer resolves it after onRoll, a chat answer rejects it', async () => {
  const { EP, sent } = load({ entity: hero(), inApp: false, socket: true })
  await EP.entity.connect()
  const shown = []
  EP.configure({ onRoll: (roll) => shown.push(roll) })

  const roll = await EP.roll('1d20', { label: 'Awareness' })
  same(roll, { name: 'Awareness', formula: '1d20', result: 14, detail: '[14]' })
  assert.equal(shown.length, 1)
  assert.equal(shown[0], roll)
  const request = sent.find((event) => event.name === 'createMessage')
  assert.ok(request.requestId)
  same(request.data, { type: 'command', content: '/roll 1d20 [Awareness]', creature: 'Brin' })

  await assert.rejects(EP.roll('banana'), (error) => error.name === 'EP.Error' && error.message === 'Invalid expression')
  assert.equal(shown.length, 1)
})

test('resolvePath reaches content paths the way the templates do, once the environment is known', async () => {
  const { EP } = load({ entity: hero(), env: { dataURL: '/campaigns/c1/', systemURL: '/systems/dragonbane/' } })
  const store = EP.entity
  assert.equal(store.resolvePath('images/brin.webp'), 'images/brin.webp')
  await store.connect()
  assert.equal(store.env.dataURL, '/campaigns/c1/')
  assert.equal(store.resolvePath('images/brin.webp'), '/campaigns/c1/images/brin.webp')
  assert.equal(store.resolvePath('/images/wp.webp'), '/systems/dragonbane/images/wp.webp')
  assert.equal(store.resolvePath('/modules/m1/images/orc.webp'), '/modules/m1/images/orc.webp')
  assert.equal(store.resolvePath('https://example.com/a.png'), 'https://example.com/a.png')
  assert.equal(store.resolvePath(''), '')
  assert.equal(store.resolvePath(undefined), undefined)
})

test('labels fall back to keys until loaded', () => {
  const { EP } = load({ entity: hero() })
  assert.equal(EP.t('Common.HitPoints'), 'Common.HitPoints')
  assert.equal(EP.label('Kin', 'elf'), 'elf')
  assert.equal(EP.label('Kin', null), '')
})

test('diff sets lists that changed length whole, and uses ids where items keep them', () => {
  const { EP } = load({ entity: hero() })
  const { diff } = EP._internal
  same(diff({ a: [{ n: 1 }] }, { a: [{ n: 1 }, { n: 2 }] }, 'data'), [{ op: 'set', path: 'data.a', value: [{ n: 1 }, { n: 2 }] }])
  same(diff({ a: [{ id: 'x', n: 1 }] }, { a: [{ id: 'x', n: 2 }] }, 'data'), [{ op: 'set', path: 'data.a[x].n', value: 2 }])
  same(diff({ s: ['a'] }, { s: ['a', 'b'] }, 'data'), [{ op: 'set', path: 'data.s', value: ['a', 'b'] }])
})

test('embed shows the copy at once and sends the op without the store\'s own keys', async () => {
  const { EP, sent } = load({ entity: hero() })
  const store = EP.entity
  await store.connect()
  const write = store.embed('data.weapons', library[0], ['damage'], 0)
  same(store.get('data.weapons[0]'), { name: 'Axe', reference: '/item/axe' })
  await write
  same(sent.at(-1).data.ops, [{ op: 'embed', path: 'data.weapons', ref: '/item/axe', keys: ['damage'], index: 0 }])
  same(store.get('data.weapons[0]'), { name: 'Axe', reference: '/item/axe', damage: '2d6' })
})

test('embed needs a reference and a data path', () => {
  const { EP } = load({ entity: hero() })
  assert.throws(() => EP.entity.embed('data.weapons', {}), /needs an entry/)
  assert.throws(() => EP.entity.embed('name', '/item/axe'), /only data paths/)
})

test('query lists entries of a kind by name', async () => {
  const { EP } = load({ entity: hero() })
  same(await EP.query({ entity: 'Item', search: 'ax' }), [{ id: 'i1', name: 'Axe', kind: 'Item', reference: '/item/axe' }])
})

test('pick in the app gives the entry, null when cancelled, or a list', async () => {
  const picked = load({ entity: hero(), picks: [library[1], library[0]] })
  same(await picked.EP.pick({ entity: 'Item' }), { id: 'i2', name: 'Rope', kind: 'Item', reference: '/item/rope' })
  same((await picked.EP.pick({ entity: 'Item', multiple: true })).map((entry) => entry.name), ['Rope', 'Axe'])
  const cancelled = load({ entity: hero(), picks: [] })
  assert.equal(await cancelled.EP.pick({ entity: 'Item' }), null)
})

test('pick in a browser goes to the configured picker, and rejects without one', async () => {
  const { EP } = load({ entity: hero(), inApp: false })
  await assert.rejects(EP.pick({ entity: 'Item' }), (error) => error.name === 'EP.Error' && error.errors[0].code === 'unsupported')
  let asked = null
  EP.configure({ picker: async (options) => { asked = options; return [library[1]] } })
  same(await EP.pick({ entity: 'Item', multiple: true }), [library[1]])
  same(asked, { entity: 'Item', multiple: true })
})

test('labels resolves once the first state has brought them', async () => {
  const { EP } = load({ entity: hero(), labels: { strings: { 'Common.HitPoints': 'Hit Points' }, enums: { Kin: { elf: 'Elf' } } } })
  let loaded = null
  EP.labels().then((labels) => { loaded = labels })
  await tick()
  assert.equal(loaded, null)
  await EP.entity.connect()
  await EP.labels()
  assert.equal(EP.t('Common.HitPoints'), 'Hit Points')
  assert.equal(EP.label('Kin', 'elf'), 'Elf')
})

test('ep-ui.js sets its dialog as the picker in a browser', async () => {
  const { EP } = load({ entity: hero(), inApp: false })
  await assert.rejects(EP.pick({ entity: 'Item' }), (error) => error.errors[0].code === 'unsupported')
  const withUI = load({ entity: hero(), inApp: false, ui: true })
  const shown = []
  withUI.context.document.createElement = (name) => { shown.push(name); throw new Error('drawn') }
  await assert.rejects(withUI.EP.pick({ entity: 'Item' }), /drawn/)
  same(shown, ['dialog'])
})

test('a starting state the app sets draws at once, and the first state then changes nothing', async () => {
  const entity = hero()
  const derived = { data: { hp: { ratio: 0.8 } } }
  const env = { dataURL: '/campaigns/c1/', systemURL: '/systems/dragonbane/' }
  const { EP } = load({ entity, derive: () => derived, env, seed: { id: 'h1', api: 1, env, model: entity, derived } })
  const store = EP.entity
  assert.equal(store.hasState, true)
  assert.equal(store.get('name'), 'Brin')
  assert.equal(store.get('view.data.hp.ratio'), 0.8)
  assert.equal(store.resolvePath('images/brin.webp'), '/campaigns/c1/images/brin.webp')

  let detail = null
  store.addEventListener('state', (event) => { detail = event.detail }, { once: true })
  await store.connect()
  assert.equal(detail.changed, false)
  same(detail.paths, [])
})

test('a starting state for another entity is ignored', () => {
  const { EP } = load({ entity: hero(), seed: { id: 'other', model: { id: 'other', name: 'Someone', data: {} } } })
  assert.equal(EP.entity.hasState, false)
  assert.equal(EP.entity.get('name'), undefined)
})

test('with the schema loaded, a write the app would refuse is refused before it is sent', async () => {
  const schema = { version: 1, enums: {}, defs: {}, data: { properties: { hp: { properties: { current: { type: 'integer', min: 0, max: 12 }, maximum: { type: 'integer' } } } } } }
  const { EP, sent } = load({ entity: hero(), schema })
  const store = EP.entity
  await store.connect()
  await new Promise((resolve) => store.addEventListener('schema', resolve, { once: true }))

  const before = sent.length
  let reported = null
  store.addEventListener('error', (event) => { reported = event.detail.errors })
  await assert.rejects(store.set('data.hp.current', 99), (error) => error.errors[0].code === 'outOfRange' && error.errors[0].path === 'data.hp.current' && error.errors[0].index === 0)
  await assert.rejects(store.set('data.hp.temporary', 1), (error) => error.errors[0].code === 'undeclared')
  assert.equal(sent.length, before)
  assert.equal(reported[0].code, 'undeclared')
  assert.equal(store.get('data.hp.current'), 10)

  await store.set('data.hp.current', '7')
  assert.equal(store.get('data.hp.current'), 7)
})
