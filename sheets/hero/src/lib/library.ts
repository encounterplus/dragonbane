import type { Hero } from './hero'

/**
 * Lets the user pick items from the library and adds a copy of each to a list: the app's library
 * list in the app, a search dialog in a browser. `keys` are the item's data the copy keeps.
 */
export async function addFromLibrary(hero: Hero, path: string, keys: string[]) {
  const entries = await EP.pick({ entity: 'Item', multiple: true })
  for (const entry of entries) {
    // one at a time: a refused copy reports through the store's error event, the others still go
    await hero.embed(path, entry, keys).catch(() => {})
  }
}
