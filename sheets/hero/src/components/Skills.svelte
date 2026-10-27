<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { label, t } from '../lib/labels.svelte'
  import { bracketed } from '../lib/format'
  import RollLink from '../lib/RollLink.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /**
   * A skill map as rows, by key like the template: core skills come with every key and their
   * name and attribute from the transforms; weapon skills only with those the hero has.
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

  // magic skills, the sheet's secondary skills, only for the schools the hero has learned
  const tables = $derived([
    { title: null, rows: rows(view.coreSkills, 'CoreSkill', 'data.coreSkills') },
    { title: 'Weapon Skills', rows: rows(view.weaponSkills, 'WeaponSkill', 'data.weaponSkills') },
    { title: t('Hero.MagicSkills'), rows: rows(view.magicSkills, 'MagicSkill', 'data.magicSkills').filter(({ level }) => level > 0) }
  ].filter(({ title, rows }) => !title || rows.length))
</script>

<div class="box">
  <div class="header">
    <h2 class="title">Skills</h2>
  </div>

  <div class="content">
    {#each tables as table}
      {#if table.title}<h4>{table.title}</h4>{/if}
      <!-- advancement mark and level before the name, the level written on a line like the
           background fields (`table.skills.levels-first`: default.css) -->
      <table class="clean striped skills levels-first">
        <thead>
          <tr>
            <th><abbr title={t('Common.Advancement')}>Adv</abbr></th>
            <th><abbr title={t('Common.Level')}>Lvl</abbr></th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {#each table.rows as row (row.key)}
            <tr>
              <td>
                <input type="checkbox" aria-label="{row.name} {t('Common.Advancement')}" use:field={{ store: hero, path: `${row.path}.advancement` }}>
              </td>
              <td>
                <input type="number" inputmode="numeric" min="0" max="18" placeholder="0" aria-label="{row.name} {t('Common.Level')}" use:field={{ store: hero, path: `${row.path}.level` }}>
              </td>
              <!-- the name rolls the skill: the level is the field -->
              <td><RollLink formula="1d20" label={row.name}><strong>{row.name}</strong></RollLink> {bracketed(row.attribute, true)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/each}
  </div>

  <div class="footer"></div>
</div>
