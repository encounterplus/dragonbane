import type { HeroData } from '../../../../cache/schemas/hero'

/** The hero's store, typed by the model schema's export (`cache/schemas/hero.d.ts`). */
export type Hero = EPEntityStore<HeroData>

/** A snapshot of the hero. */
export type HeroSnapshot = EPSnapshot<HeroData>

/** The hero the sheet's address names (`?id=`), or `null` when it names none. */
export const hero = EP.entity as Hero | null
