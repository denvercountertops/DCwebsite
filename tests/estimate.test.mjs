import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateEstimate, estimateSummary, EMPTY_ADD_ONS } from '../src/lib/estimate.ts'

test('45 sq ft: Standard is $1,890 and Build Your Own is $1,600 including its required template', () => {
  assert.equal(calculateEstimate(45, 'standard', EMPTY_ADD_ONS).total, 1890)
  const byo = calculateEstimate(45, 'byo', EMPTY_ADD_ONS)
  assert.equal(byo.rate, 30)
  assert.equal(byo.total, 1600)
  assert.deepEqual(byo.extras, [{ label: 'Template appointment (required)', amount: 250 }])
})

test('all five quantity add-ons contribute; Standard excludes every Build Your Own fee', () => {
  const quantities = { undermount: 2, veinMatching: 3, cutout: 2, vanity: 1, attachment: 2 }
  assert.equal(calculateEstimate(45, 'byo', quantities).total, 3210)
  const standard = calculateEstimate(45, 'standard', quantities)
  assert.equal(standard.total, 1890)
  assert.deepEqual(standard.extras, [])
})

test('fractional sketch areas round consistently in the total and breakdown', () => {
  assert.equal(calculateEstimate(33.7, 'standard', EMPTY_ADD_ONS).total, 1415)
  assert.equal(calculateEstimate(33.7, 'byo', EMPTY_ADD_ONS).total, 1261)
})

test('quote summary carries selected program, itemization and unpriced removal', () => {
  const summary = estimateSummary(45, 'byo', { ...EMPTY_ADD_ONS, veinMatching: 2 })
  assert.match(summary, /Build Your Own: 45 sq ft × \$30 = \$1,350/)
  assert.match(summary, /Vein matching: 2 × \$200: \$400/)
  assert.match(summary, /total \$2,000 labor/)
  assert.match(summary, /priced after visit, not included in total/)
})
