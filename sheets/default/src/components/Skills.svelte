<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { label, t } from '../lib/labels'
  import { bracketed } from '../lib/format'
  import RollLink from '../lib/RollLink.svelte'
  import { weaponSkillAttributes } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /**
   * A skill map as rows, by key like the template: core skills come with every key and their
   * name and attribute from the transforms; weapon skills only with those the hero has (below).
   */
  function rows(skills: Record<string, any> | undefined, enumName: string, path: string) {
    return Object.entries(skills ?? {})
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, skill]) => ({
        key,
        name: skill?.name || label(enumName, key),
        attribute: skill?.attribute,
        level: skill?.level ?? 0,
        path: `${path}.${key}`
      }))
  }

  /** Every weapon skill, as on the paper sheet, with its attribute from the rules. */
  const weaponSkills = $derived(Object.fromEntries(
    Object.entries(weaponSkillAttributes).map(([key, attribute]) => [key, { attribute, ...view.weaponSkills?.[key as keyof typeof weaponSkillAttributes] }])
  ))

  // core skills in one column, weapon skills and magic skills, the sheet's secondary skills, in the
  // other; magic skills only for the schools the hero has learned
  const columns = $derived([
    [
      { title: null, rows: rows(view.coreSkills, 'CoreSkill', 'data.coreSkills') }
    ],
    [
      { title: t('Hero.WeaponSkills'), rows: rows(weaponSkills, 'WeaponSkill', 'data.weaponSkills') },
      { title: t('Hero.MagicSkills'), rows: rows(view.magicSkills, 'MagicSkill', 'data.magicSkills').filter(({ level }) => level > 0) }
    ].filter(({ rows }) => rows.length)
  ])
</script>

<div class="box">
  <div class="header">
    <h2 class="title">{t('Common.Skills')}</h2>
  </div>

  <!-- the columns side by side on a wide sheet (`.skill-columns`: default.css) -->
  <div class="content skill-columns">
    {#each columns as tables}
      <div>
        {#each tables as table}
          {#if table.title}<h4>{table.title}</h4>{/if}
          <!-- advancement mark and level before the name, the level written on a line like the
               background fields (`table.skills.levels-first`: default.css) -->
          <table class="clean striped skills levels-first">
            <thead>
              <tr>
                <th><abbr title={t('Common.Advancement')}>{t('Hero.AdvancementShort')}</abbr></th>
                <th><abbr title={t('Common.Level')}>{t('Hero.LevelShort')}</abbr></th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {#each table.rows as row (row.key)}
                <tr>
                  <td>
                    <input type="checkbox" aria-label="{row.name} {t('Common.Advancement')}" use:EP.field={{ store: hero, path: `${row.path}.advancement` }}>
                  </td>
                  <td>
                    <input type="number" inputmode="numeric" min="0" max="18" placeholder="0" aria-label="{row.name} {t('Common.Level')}" use:EP.field={{ store: hero, path: `${row.path}.level` }}>
                  </td>
                  <!-- the name rolls the skill: the level is the field -->
                  <td><RollLink formula="1d20" label={row.name}>{row.name}</RollLink> {bracketed(row.attribute && t(`Attribute.${row.attribute.toUpperCase()}`))}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        {/each}
      </div>
    {/each}
  </div>

  <div class="footer"></div>
</div>
