import { plants, shelves } from './model.js'

export const stock = plants.slice(0, 4)
export const shelfName = (id) =>
  shelves.find((row) => row[0] === id)?.[1] ?? 'Bench'
export const plantName = (id) => stock.find((row) => row[0] === id)?.[1]
export const shelfContents = (shop, shelf) =>
  stock.filter(([id]) => shop.locations[id] === shelf)
export function newShop() {
  return {
    locations: Object.fromEntries(
      stock.map(([id, , , , shelf]) => [id, shelf]),
    ),
    allowNull: false,
    requireStock: false,
    plant: 13,
    shelf: null,
    picked: null,
    message: 'Daisy and Cactus share shelf 8. Try moving Daisy to Bright.',
    error: false,
    before: null,
  }
}
export function updateShop(shop, event) {
  const { locations, allowNull, requireStock } = shop
  const { plant, shelf, kind } = event
  const failed = (message) => ({ ...shop, error: true, message, before: null })
  const next = { ...shop, error: false, before: null, picked: null }
  if (kind === 'reset') return newShop()
  if (kind === 'allowNull') {
    const waiting = shelfContents(shop, null)
    if (allowNull && waiting.length)
      return failed(
        'Move ' +
          waiting[0][1] +
          ' off the bench before requiring every plant to have a shelf.',
      )
    return {
      ...next,
      allowNull: !allowNull,
      message: allowNull
        ? 'Two bars mean exactly one shelf. Every plant needs a shelf ID.'
        : 'Circle and bar mean zero or one shelf. Move a plant to the bench to see NULL.',
    }
  }
  if (kind === 'requireStock') {
    const empty = shelves.find(([id]) => shelfContents(shop, id).length === 0)
    if (!requireStock && empty)
      return failed(
        empty[1] +
          ' is empty. Add a plant there before requiring one or more on every shelf.',
      )
    return {
      ...next,
      requireStock: !requireStock,
      message: requireStock
        ? 'The circle allows zero. Try moving the last plant off a shelf.'
        : 'The bar requires at least one plant. Try moving the last plant off a shelf.',
    }
  }
  if (kind === 'shelf') {
    const items = shelfContents(shop, shelf)
    return {
      ...next,
      shelf,
      plant: null,
      message: items.length
        ? shelfName(shelf) +
          ' is shelf ' +
          shelf +
          '. ' +
          items.map((p) => p[1]).join(', ') +
          (items.length === 1 ? ' points' : ' point') +
          ' to this row.'
        : shelfName(shelf) + ' still exists even when no plants refer to it.',
    }
  }
  const name = plantName(plant)
  if (!name) return shop
  const old = locations[plant]
  if (kind === 'pick') {
    return {
      ...next,
      plant,
      picked: plant,
      shelf: null,
      message:
        name +
        (old === null
          ? ' has no shelf. NULL means there’s no link to follow.'
          : ' points to ' + shelfName(old) + ' through shelf_id ' + old + '.') +
        ' Choose a shelf to move it.',
    }
  }
  if (kind !== 'move') return shop
  if (shelf === null && !allowNull)
    return failed(
      'Every plant needs a shelf. Change “Shelves per plant” to zero or one to allow NULL.',
    )
  if (shelf !== null && !shelves.some(([id]) => id === shelf))
    return failed(
      'No shelf has ID ' +
        shelf +
        '. The foreign key blocks this change, so ' +
        name +
        ' stays put.',
    )
  if (old === shelf)
    return {
      ...next,
      plant,
      picked: plant,
      shelf: null,
      message:
        name +
        ' is already ' +
        (old === null ? 'on the bench.' : 'on ' + shelfName(old) + '.'),
    }
  if (requireStock && old !== null && shelfContents(shop, old).length === 1)
    return failed(
      shelfName(old) +
        ' needs at least one plant. Move another plant there first or allow empty shelves.',
    )
  return {
    ...next,
    locations: { ...locations, [plant]: shelf },
    plant,
    shelf: null,
    before: { plant, old },
    message:
      shelf === null
        ? name + ' is on the bench. NULL has no matching shelf row.'
        : name +
          ' moved to ' +
          shelfName(shelf) +
          '. Only its foreign key value changed.',
  }
}
