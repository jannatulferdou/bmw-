import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildShareUrl,
  buildSummary,
  configurationFromUrl,
  parseConfiguration,
  serializeConfiguration,
} from '../src/lib/configuration.ts'

test('rejects unknown versions, invalid paint and malformed stored values', () => {
  for (const value of [
    null,
    [],
    'blue',
    3,
    { version: 2, paint: 'portimao-blue', wheels: 'silver' },
    { version: 1, paint: '<script>', wheels: 'silver' },
    { version: 1, paint: 'alpine-white', wheels: 'unknown' },
  ])
    assert.equal(parseConfiguration(value), null)
})

test('stored choices round-trip through stable IDs', () => {
  const build = { paint: 2, wheels: 'graphite' as const, cabin: 'cognac' as const }
  assert.deepEqual(parseConfiguration(serializeConfiguration(build)), build)
})

test('share links preserve other URL parameters and restore the selected build', () => {
  const build = { paint: 1, wheels: 'graphite' as const, cabin: 'ivory' as const }
  const url = new URL(buildShareUrl(build, 'https://example.test/?campaign=showcase#experience'))
  assert.equal(url.hash, '#configure')
  assert.equal(url.searchParams.get('campaign'), 'showcase')
  assert.deepEqual(configurationFromUrl(url.search), build)
  assert.equal(configurationFromUrl('?paint=invalid'), null)
  assert.equal(configurationFromUrl('?campaign=showcase'), null)
})

test('download summary includes the chosen finishes and identifies the concept', () => {
  const summary = buildSummary({ paint: 3, wheels: 'graphite', cabin: 'anthracite' })
  assert.match(summary, /Black Sapphire/)
  assert.match(summary, /Graphite/)
  assert.match(summary, /Not an order, quotation or booking/)
})

test('legacy builds acquire the default cabin and invalid finishes are rejected', () => {
  assert.deepEqual(parseConfiguration({ version: 1, paint: 'alpine-white', wheels: 'silver' }), {
    paint: 1,
    wheels: 'silver',
    cabin: 'anthracite',
  })
  assert.equal(
    parseConfiguration({ version: 1, paint: 'alpine-white', wheels: 'silver', cabin: 'invalid' }),
    null,
  )
})
