import assert from 'node:assert/strict'
import test from 'node:test'

const listUrl = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20'
const detailUrl = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/164/'
const record = {
  id: 164,
  full_name: 'Falcon 9 Block 5',
  description: 'Reusable first stage.',
  image_url: 'https://example.org/falcon.jpg',
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
  maiden_flight: '2018-05-11',
  launch_cost: '52000000',
}
const rocket = {
  id: '164',
  name: 'Falcon 9 Block 5',
  description: 'Reusable first stage.',
  imageUrl: 'https://example.org/falcon.jpg',
  country: 'USA',
  firstFlight: '2018-05-11',
  launchCost: 52000000,
}
const localDraft = {
  name: 'New vehicle', description: null, imageUrl: null,
  country: null, firstFlight: null, launchCost: 0,
}

// Each import gets a fresh in-memory session, just like reloading the app.
async function newSession(t) {
  const { useRockets } = await import(`../src/stores/rockets.ts?session=${encodeURIComponent(t.name)}`)
  return useRockets()
}

test('the detailed list tolerates missing fields and skips unusable IDs', async (t) => {
  const store = await newSession(t)
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({
    results: [null, {}, record, {
      id: 9, full_name: '', name: 'Prototype', description: '  ', image_url: 'data:text/plain,test',
      manufacturer: null, maiden_flight: null, launch_cost: null,
    }, { id: 10, launch_cost: 0, maiden_flight: 'invalid', image_url: '/relative.jpg' },
    { ...record, full_name: 'Duplicate row' }],
  }))

  await store.loadList()
  assert.equal(fetch.mock.calls[0].arguments[0], listUrl)
  assert.equal(store.listStatus.value, 'ready')
  const [first, second, third] = store.rockets.value
  assert.equal(store.rockets.value.length, 3)
  assert.deepEqual(first, rocket)
  assert.deepEqual(second, {
    id: '9', name: 'Prototype', description: null, imageUrl: null,
    country: null, firstFlight: null, launchCost: null,
  })
  assert.ok(third.name)
  assert.equal(third.launchCost, 0)
  assert.equal(third.firstFlight, null)
  assert.equal(third.imageUrl, null)
  assert.deepEqual(await store.getRocket('164', new AbortController().signal), rocket)
  await store.loadList()
  assert.equal(fetch.mock.callCount(), 1)
})

test('overlapping list loads preserve rockets added during the request', async (t) => {
  const store = await newSession(t)
  const response = Promise.withResolvers()
  const fetch = t.mock.method(globalThis, 'fetch', () => response.promise)
  assert.equal(store.listStatus.value, 'idle')
  const first = store.loadList()
  const second = store.loadList()
  assert.equal(store.listStatus.value, 'loading')
  const local = store.addRocket(localDraft)
  const another = store.addRocket({ ...localDraft, imageUrl: 'http://example.org/unsafe.jpg' })
  assert.notEqual(local.id, another.id)
  assert.equal(another.imageUrl, null)
  assert.deepEqual(await store.getRocket(local.id, new AbortController().signal), local)
  response.resolve(Response.json({ results: [record] }))
  await Promise.all([first, second])
  assert.equal(store.listStatus.value, 'ready')
  assert.deepEqual(store.rockets.value.map((item) => item.id), [another.id, local.id, '164'])
  assert.equal(fetch.mock.callCount(), 1)
})

test('rate limiting, network failure, and invalid responses allow a later retry', async (t) => {
  const store = await newSession(t)
  const local = store.addRocket(localDraft)
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429 }))
  await store.loadList()
  assert.equal(store.listStatus.value, 'error')
  assert.match(store.listError.value, /limit|too many|429/i)
  assert.deepEqual(store.rockets.value, [local])

  fetch.mock.mockImplementation(async () => { throw new TypeError('Failed to fetch') })
  await store.loadList()
  assert.equal(store.listStatus.value, 'error')
  assert.match(store.listError.value, /connection|network|offline/i)

  fetch.mock.mockImplementation(async () => Response.json({}))
  await store.loadList()
  assert.equal(store.listStatus.value, 'error')
  fetch.mock.mockImplementation(async () => Response.json({ results: [] }))
  await store.loadList()
  assert.equal(store.listStatus.value, 'ready')
  assert.equal(store.listError.value, '')
  assert.deepEqual(store.rockets.value, [local])
})

test('a detail deep link loads by ID and leaves the filtered catalog untouched', async (t) => {
  const store = await newSession(t)
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(record))
  const { signal } = new AbortController()
  assert.deepEqual(await store.getRocket('164', signal), rocket)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, detailUrl)
  assert.equal(options.signal, signal)
  assert.equal(store.listStatus.value, 'idle')
  assert.deepEqual(store.rockets.value, [])
})

test('a missing detail is distinct from a failed request or inconsistent response', async (t) => {
  const store = await newSession(t)
  const { signal } = new AbortController()
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }))
  assert.equal(await store.getRocket('local-expired', signal), null)
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(await store.getRocket('164', signal), null)
  fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }))
  await assert.rejects(store.getRocket('164', signal))
  fetch.mock.mockImplementation(async () => Response.json({ id: 9 }))
  await assert.rejects(store.getRocket('164', signal))
  fetch.mock.mockImplementation(async () => Response.json(record))
  assert.deepEqual(await store.getRocket('164', signal), rocket)
})

test('a cancelled detail request cannot replace its successful retry', async (t) => {
  const store = await newSession(t)
  const delayed = Promise.withResolvers()
  const fetch = t.mock.method(globalThis, 'fetch', () => delayed.promise)
  const controller = new AbortController()
  const pending = store.getRocket('164', controller.signal)
  controller.abort()
  const { signal } = new AbortController()
  fetch.mock.mockImplementation(async () => Response.json(record))
  assert.deepEqual(await store.getRocket('164', signal), rocket)
  delayed.resolve(Response.json({ ...record, full_name: 'Stale name' }))
  await assert.rejects(pending, { name: 'AbortError' })
  assert.deepEqual(await store.getRocket('164', signal), rocket)
})

test('aborting a streamed detail response preserves the cancellation reason', async (t) => {
  const store = await newSession(t)
  const controller = new AbortController()
  const reading = Promise.withResolvers()
  const stream = new ReadableStream({
    start(streamController) {
      controller.signal.addEventListener('abort', () => streamController.error(controller.signal.reason))
    },
    pull() { reading.resolve() },
  }, { highWaterMark: 0 })
  t.mock.method(globalThis, 'fetch', async () => new Response(stream))
  const pending = store.getRocket('164', controller.signal)
  await reading.promise
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
})
