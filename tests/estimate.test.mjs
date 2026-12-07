import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateEstimate, estimateSummary, estimateDisclaimer, EMPTY_ADD_ONS } from '../src/lib/estimate.ts'

test('Build Your Own fabrication only drops the installation rate', () => {
  assert.equal(calculateEstimate(45, 'byo', EMPTY_ADD_ONS, false, false).total, 810)
  assert.equal(calculateEstimate(45, 'byo', EMPTY_ADD_ONS, false, true).total, 1350)
  assert.equal(calculateEstimate(45, 'standard', EMPTY_ADD_ONS, false, false).total, 1890)
  assert.match(estimateSummary(45, 'byo', EMPTY_ADD_ONS, false, false), /Fabrication only; installation not included/)
  assert.match(estimateDisclaimer('byo', true, false), /\(fabrication only\)/)
})

test('declining the template removes exactly $250 without removing selected services', () => {
  const quantities = { ...EMPTY_ADD_ONS, undermount: 1, attachment: 1 }
  const selected = calculateEstimate(45, 'byo', quantities, true)
  const declined = calculateEstimate(45, 'byo', quantities, false)
  assert.equal(selected.total - declined.total, 250)
  assert.equal(declined.total, 1630)
  assert.equal(declined.extras.some(item => item.label.includes('Template')), false)
  assert.equal(calculateEstimate(45, 'byo', EMPTY_ADD_ONS, false).total, 1350)
  assert.equal(calculateEstimate(33.7, 'byo', EMPTY_ADD_ONS, false).total, 1011)
  assert.equal(calculateEstimate(45, 'standard', quantities, false).total, 1890)
  assert.match(estimateSummary(45, 'byo', quantities, false), /Template appointment declined; customer will supply dimensions/)
  assert.match(estimateSummary(45, 'byo', quantities, false), /responsible for any measurement mistakes and the cost of resulting modifications or remakes/)
  assert.match(estimateDisclaimer('byo', false), /supplied dimensions and project details are reviewed/)
  assert.match(estimateDisclaimer('standard', false), /after your template appointment/)
})

test('45 sq ft: Standard is $1,890 and Build Your Own is $1,600 including its selected template', () => {
  assert.equal(calculateEstimate(45, 'standard', EMPTY_ADD_ONS).total, 1890)
  const byo = calculateEstimate(45, 'byo', EMPTY_ADD_ONS)
  assert.equal(byo.rate, 30)
  assert.equal(byo.total, 1600)
  assert.deepEqual(byo.extras, [{ label: 'Template appointment', amount: 250 }])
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
