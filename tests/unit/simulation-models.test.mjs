import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  reportedActivity, comparableActivity, lateFeed, compareActivity, planCover,
} from '../../src/components/sections/HowIWork/simulationModels.ts'

test('the simulated activity alert compares only complete feeds after the check', () => {
  assert.equal(lateFeed.name, 'West')
  assert.equal(lateFeed.values.length, 6)
  assert.deepEqual([reportedActivity.first, reportedActivity.second], [1440, 902])
  assert.equal(Math.round(reportedActivity.change), -37)
  assert.deepEqual([comparableActivity.first, comparableActivity.second], [901, 902])
  assert.equal(comparableActivity.change.toFixed(1), '0.1')
  assert.equal(compareActivity([]).change, null)
})

test('the rota checker preserves both breaks without moving a shortfall to the next hour', () => {
  assert.equal(planCover(false).relief, 2)
  assert.equal(planCover(true).relief, 0)
  assert.equal(planCover(true, 6).relief, 1)
  for (const movable of [false, true]) {
    for (const laterDemand of [3, 5, 6, 7]) {
      const plan = planCover(movable, laterDemand)
      assert.equal(plan.breaksAtPeak + plan.breaksLater, 2)
      assert.equal(plan.peakCover + plan.relief, 7)
      assert.ok(plan.laterCover >= laterDemand)
    }
  }
})
