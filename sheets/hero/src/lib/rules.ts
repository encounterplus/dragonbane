// Dragonbane's rules the sheet applies: game rules belong to the system, never to the SDK.
import type { HeroData } from '../../../../cache/schemas/hero'

/** The conditions, by the attribute each one weakens, in the order the sheet shows them. */
export const conditions = [
  { attribute: 'str', condition: 'exhausted', label: 'Exhausted' },
  { attribute: 'con', condition: 'sickly', label: 'Sickly' },
  { attribute: 'agl', condition: 'dazed', label: 'Dazed' },
  { attribute: 'int', condition: 'angry', label: 'Angry' },
  { attribute: 'wil', condition: 'scared', label: 'Scared' },
  { attribute: 'cha', condition: 'disheartened', label: 'Disheartened' }
] as const

/** A shift rest: all HP and WP back, every condition healed, the shorter rests available again. */
export function shiftRest(data: HeroData) {
  for (const pool of [data.hp, data.wp]) {
    if (pool?.maximum !== undefined && pool.maximum !== null) {
      pool.current = pool.maximum
    }
  }
  data.conditions ??= {}
  for (const { condition } of conditions) {
    data.conditions[condition] = false
  }
  data.rest = { ...data.rest, round: false, stretch: false }
}
