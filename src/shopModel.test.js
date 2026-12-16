import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newShop, updateShop, shelfContents } from './shopModel.js'
const move = (shop, plant, shelf) =>
  updateShop(shop, { kind: 'move', plant, shelf })
const change = (shop, kind) => updateShop(shop, { kind })
test('one pot moves with one foreign key edit', () => {
  const original = newShop(),
    updated = move(original, 13, 2)
  assert.deepEqual(updated.locations, { ...original.locations, 13: 2 })
  assert.equal(shelfContents(original, 8).length, 2)
  assert.deepEqual(
    shelfContents(updated, 8).map((p) => p[1]),
    ['Cactus'],
  )
  assert.deepEqual(updated.before, { plant: 13, old: 8 })
})
test('optional placement and missing parents are separate rules', () => {
  const original = newShop()
  assert.ok(move(original, 13, null).error)
  const optional = change(original, 'allowNull')
  assert.ok(move(optional, 13, 9).error)
  const bench = move(optional, 13, null)
  assert.equal(bench.locations[13], null)
  assert.equal(change(bench, 'allowNull').allowNull, true)
  assert.equal(change(move(bench, 13, 2), 'allowNull').allowNull, false)
})
test('requireStock protects the last pot, never the number of pots above one', () => {
  const shop = change(newShop(), 'requireStock')
  const one = move(shop, 13, 2)
  assert.equal(one.locations[13], 2)
  const zero = move(one, 12, 5)
  assert.equal(zero.error, true)
  assert.equal(zero.locations[12], 8)
  const empty = move(change(one, 'requireStock'), 12, 5)
  assert.equal(shelfContents(empty, 8).length, 0)
  assert.equal(change(empty, 'requireStock').requireStock, false)
})
test('a picked row can be placed, traced from its parent and reset', () => {
  let shop = updateShop(newShop(), { kind: 'pick', plant: 11 })
  assert.equal(shop.picked, 11)
  shop = move(shop, shop.picked, 8)
  assert.equal(shop.picked, null)
  const trace = updateShop(shop, { kind: 'shelf', shelf: 8 })
  assert.match(trace.message, /Fern, Cactus, Daisy/)
  assert.deepEqual(change(trace, 'reset'), newShop())
})
