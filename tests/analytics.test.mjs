import test from 'node:test'
import assert from 'node:assert/strict'
import { trackEvent, trackSketchStarted } from '../src/lib/analytics.ts'

test('analytics is safe without a browser and routes only once to GA4 or GTM', () => {
  trackEvent('exact_price_clicked')
  const calls = []
  const events = []
  globalThis.window = { gtag: (...args) => calls.push(args), dataLayer: [], dispatchEvent: event => events.push(event.detail) }
  trackEvent('estimate_program_selected', { program: 'Build Your Own', tool: 'sketch' })
  assert.deepEqual(calls[0], ['event', 'estimate_program_selected', { program: 'Build Your Own', tool: 'sketch' }])
  assert.equal(window.dataLayer.length, 0)
  delete window.gtag
  trackEvent('exact_price_clicked', { tool: 'ballpark' })
  assert.deepEqual(window.dataLayer[0], { event: 'exact_price_clicked', tool: 'ballpark' })
  delete window.dataLayer
  assert.doesNotThrow(() => trackEvent('exact_price_clicked'))
  window.gtag = () => { throw new Error('blocked') }
  assert.doesNotThrow(() => trackEvent('exact_price_clicked'))
  delete window.gtag
  const storage = new Map()
  globalThis.sessionStorage = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
  trackSketchStarted()
  trackSketchStarted()
  assert.equal(events.filter(item => item.event === 'sketch_started').length, 1)
  delete globalThis.window
  delete globalThis.sessionStorage
})
