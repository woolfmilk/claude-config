import { expect, mock, test } from 'claude-code/testing'

import { cleanRewrite, toGauges } from '../hooks/register'

const T0 = 1_800_000_000_000
const MIN = 60_000

const BAND = {
  plugin: 'prompt-bar',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 9 },
    view: {},
  },
} as const

const USAGE = {
  startedAt: T0,
  context: { window: 200_000, tokens: 84_000, percent: 42 },
  rateLimits: [
    { kind: 'five_hour', percentUsed: 18 },
    { kind: 'seven_day', percentUsed: 63.4 },
  ],
  promptCache: { isWarm: true, expiresAt: T0 + 42 * MIN, ttl: '1h' },
}

const SURFACES = ['terminal', 'desktop'] as const

for (const surface of SURFACES) {
  test(`${surface}: rings, cache countdown, and no model call`, async ($, on) => {
    const clock = mock.clock(on, { now: T0 })
    let modelCalls = 0
    on('model.complete', () => {
      modelCalls += 1
      return { value: { isAnswered: false, reason: 'empty-reply', usage: {} } } as never
    })
    on('session.usage', () => ({ value: USAGE }) as never)
    on('session.start', (_, e) => ({ cwd: e.cwd }))

    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, surface })

    expect((await ui.find({ type: 'Text', text: /Context 42%/ }))).toBeTruthy()
    expect((await ui.find({ type: 'Text', text: /5h 18%/ }))).toBeTruthy()
    expect((await ui.find({ type: 'Text', text: /7d 63%/ }))).toBeTruthy()
    expect((await ui.find({ type: 'Text', text: /cache warm.*42m/i }))).toBeTruthy()
    expect(await ui.find({ key: 'master' })).toBeTruthy()

    // The countdown moves with the clock, then goes cold.
    await clock.advance(31 * MIN)
    expect((await ui.find({ type: 'Text', text: /cache warm.*11m/i }))).toBeTruthy()
    await clock.advance(12 * MIN)
    expect((await ui.find({ type: 'Text', text: /cache cold/i }))).toBeTruthy()

    expect(modelCalls).toBe(0)
    await ui.unmount()
  })

  test(`${surface}: Master prompt rewrites the draft, Undo puts it back`, async ($, on) => {
    mock.clock(on, { now: T0 })
    let draft = 'fix the login bug'
    let asked: { model: string; prompt: unknown; system?: unknown } | undefined
    on('session.usage', () => ({ value: USAGE }) as never)
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('session.model', () => ({ value: 'claude-opus-5-5' }) as never)
    on('prompt.read', () => ({ value: { text: draft, cursor: draft.length } }) as never)
    on('prompt.fill', (_, e) => {
      draft = e.text
      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('model.complete', (_, e) => {
      asked = e as never
      return {
        value: { isAnswered: true, text: '```\nFind and fix the login bug, then prove it with a test.\n```', usage: {} },
      } as never
    })

    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, surface })

    await ui.press({ key: 'master' })

    expect(asked?.model).toBe('claude-opus-5-5')
    expect(String(asked?.prompt)).toContain('fix the login bug')
    expect(draft).toBe('Find and fix the login bug, then prove it with a test.')

    expect(await ui.find({ key: 'undo' })).toBeTruthy()
    await ui.press({ key: 'undo' })
    expect(draft).toBe('fix the login bug')
    expect(await ui.find({ key: 'undo' })).toBeUndefined()
    await ui.unmount()
  })
}

test('Master prompt on an empty draft calls no model', async ($, on) => {
  mock.clock(on, { now: T0 })
  let modelCalls = 0
  const toasts: string[] = []
  on('session.usage', () => ({ value: USAGE }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.read', () => ({ value: { text: '   ', cursor: 0 } }) as never)
  on('ui.toast', (_, e) => {
    toasts.push(String((e as { text?: unknown }).text))
    return { value: undefined } as never
  })
  on('model.complete', () => {
    modelCalls += 1
    return { value: { isAnswered: false, reason: 'empty-reply', usage: {} } } as never
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'master' })

  expect(modelCalls).toBe(0)
  expect(toasts.join(' ')).toContain('type a draft')
  await ui.unmount()
})

test('a fresh session shows no readings and a cold cache', async ($, on) => {
  mock.clock(on, { now: T0 })
  on('session.usage', () => ({ value: { startedAt: T0, context: { window: 200_000 }, rateLimits: [] } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /Context –/ }))).toBeTruthy()
  expect((await ui.find({ type: 'Text', text: /Cache cold/ }))).toBeTruthy()
  await ui.unmount()
})

test('gauges: engine cache wins; an older engine falls back to an hour after the last turn', () => {
  const reading = { context: { percent: 10 }, rateLimits: [] }
  expect(toGauges(reading, T0).cacheExpiresAt).toBe(T0 + 60 * MIN)
  expect(toGauges(reading, null).cacheExpiresAt).toBe(null)
  expect(toGauges({ ...reading, promptCache: { isWarm: false, expiresAt: T0 } }, T0).cacheExpiresAt).toBe(null)
  expect(toGauges({ ...reading, promptCache: { isWarm: true, expiresAt: T0 + 5 } }, null).cacheExpiresAt).toBe(T0 + 5)
})

test('cleanRewrite strips a code fence and draft tags', () => {
  expect(cleanRewrite('```markdown\nDo X well.\n```')).toBe('Do X well.')
  expect(cleanRewrite('<draft>\nDo Y.\n</draft>')).toBe('Do Y.')
  expect(cleanRewrite('  Plain.  ')).toBe('Plain.')
})
