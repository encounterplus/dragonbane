// Dragonbane's rules the sheet applies: game rules belong to the system, never to the SDK.
import type { Attribute, HeroData, WeaponSkill } from '../../../../cache/schemas/hero'

/**
 * The conditions, by the attribute each one weakens, in the order the sheet shows them; `label`
 * and `short` are text keys, `short` the one that fits the badge under the attribute panel's ring.
 */
export const conditions = [
  { attribute: 'str', condition: 'exhausted', label: 'Condition.Exhausted', short: 'Condition.Exhausted' },
  { attribute: 'con', condition: 'sickly', label: 'Condition.Sickly', short: 'Condition.Sickly' },
  { attribute: 'agl', condition: 'dazed', label: 'Condition.Dazed', short: 'Condition.Dazed' },
  { attribute: 'int', condition: 'angry', label: 'Condition.Angry', short: 'Condition.Angry' },
  { attribute: 'wil', condition: 'scared', label: 'Condition.Scared', short: 'Condition.Scared' },
  { attribute: 'cha', condition: 'disheartened', label: 'Condition.Disheartened', short: 'Condition.DisheartenedShort' }
] as const

/** The attribute each weapon skill is rolled against, as on the character sheet. */
export const weaponSkillAttributes: Record<WeaponSkill, Attribute> = {
  axes: 'str',
  bows: 'agl',
  brawling: 'str',
  crossbows: 'agl',
  hammers: 'str',
  knives: 'agl',
  slings: 'agl',
  spears: 'str',
  staves: 'agl',
  swords: 'str'
}

/** A skill's base chance, from its attribute's score; a skill above it is trained. */
export function baseChance(score = 0) {
  return score <= 5 ? 3 : score <= 8 ? 4 : score <= 12 ? 5 : score <= 15 ? 6 : 7
}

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
