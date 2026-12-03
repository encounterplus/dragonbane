/**
 * The hero's abilities (the view's list, with `descrHTML` from the transforms), each tagged with
 * the kin or profession that gives it; then those kin and profession give that the hero's list
 * lacks, copied whole when the kin or profession was picked (names only on older heroes). The
 * hero's own keep their model `path`; those kin and profession give have none. `origin` is the
 * entity's name, `Kin` or `Profession`, its text `Entity.<origin>`.
 */
export function heroAbilities(view: Record<string, any>): any[] {
  // by lower-case name; those left once the hero's list is matched come after it
  const given = new Map<string, any>()
  for (const [origin, entries] of [['Kin', view.kin?.abilities], ['Profession', view.profession?.abilities]] as const) {
    for (const entry of (entries ?? []) as any[]) {
      const ability = typeof entry === 'string' ? { name: entry } : entry
      given.set((ability.name ?? '').toLowerCase(), { ...ability, origin })
    }
  }
  const own = ((view.abilities ?? []) as any[]).map((ability, index) => {
    const key = (ability.name ?? '').toLowerCase()
    const origin = given.get(key)?.origin
    given.delete(key)
    return { ...ability, origin, path: `data.abilities[${index}]` }
  })
  return [...own, ...given.values()]
}
