<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { label, t, tf } from '../lib/labels'
  import { joined } from '../lib/format'
  import { addFromLibrary } from '../lib/library'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import RollLink from '../lib/RollLink.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  const armor = $derived([
    { kind: 'body', piece: view.armor },
    { kind: 'helmet', piece: view.helmet }
  ])

  /** What a weapon copied from the library keeps. */
  const weaponKeys = ['skill', 'grip', 'range', 'damage', 'durability', 'features', 'descr']

  function features(weapon: any) {
    return joined((weapon.features ?? []).map((feature: string) => label('WeaponFeature', feature)), ', ')
  }
</script>

<!-- a narrow sheet folds grip, range and durability under the name; a wide one gives each its
     column, with the features (`.wide`, `.narrow`: default.css). A phone leaves out Broken
     (`.broken`), and `.table-clip` keeps a table still too wide from widening the page -->
<div class="box">
  <div class="table-clip">
  <table class="fancy striped inverse weapons">
    <thead>
      <tr>
        <th class="text-center">{t('Hero.Weapons')}</th>
        <th class="text-center">{t('Entity.Skill')}</th>
        <th class="text-center wide">{t('Item.Grip')}</th>
        <th class="text-center wide">{t('Common.Range')}</th>
        <th class="text-center"><abbr title={t('Common.Damage')}>{t('Hero.DamageShort')}</abbr></th>
        <th class="text-center wide"><abbr title={t('Item.Durability')}>{t('Hero.DurabilityShort')}</abbr></th>
        <th class="text-center wide">{t('Item.Features')}</th>
        <th class="text-center broken"><abbr title={t('Item.Broken')}>{t('Hero.BrokenShort')}</abbr></th>
        <th></th>
      </tr>
    </thead>
    <tbody>
    <tr><td colspan="5"></td></tr>
      {#each view.weapons ?? [] as weapon, index}
        <tr>
          <td>
            <strong>{#if weapon.reference}<a href={weapon.reference}>{weapon.name}</a>{:else}{weapon.name}{/if}</strong>
            <p class="narrow">{joined([label('ItemGrip', weapon.grip), weapon.range && tf('Hero.RangeValue', { range: weapon.range }), weapon.durability != null && tf('Hero.DurabilityValue', { durability: weapon.durability })])}</p>
          </td>
          <!-- the attack, rolled against the weapon's skill level (as the combat card's attack link) -->
          <td class="text-center">
            {#if view.weaponSkills?.[weapon.skill]?.level != null}
              <RollLink formula="1d20" label={weapon.name}>{view.weaponSkills[weapon.skill].level}</RollLink>
            {/if}
          </td>
          <td class="text-center wide">{label('ItemGrip', weapon.grip)}</td>
          <td class="text-center wide">{weapon.range ?? ''}</td>
          <td class="text-center">{weapon.damage ?? ''}</td>
          <td class="text-center wide">{weapon.durability ?? ''}</td>
          <td class="wide">{features(weapon)}</td>
          <td class="text-center broken">
            <input type="checkbox" use:EP.field={{ store: hero, path: `data.weapons[${index}].broken` }}>
          </td>
          <td class="text-center">
            <RemoveButton name={weapon.name} onremove={() => hero.remove(`data.weapons[${index}]`)} />
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  </div>
  <div class="actions">
    <button class="outline" onclick={() => addFromLibrary(hero, 'data.weapons', weaponKeys)}>{t('Hero.AddWeapon')}</button>
  </div>
  <footer></footer>
</div>

<div class="armors">
  {#each armor as { kind, piece }}
    <div class="armor {kind}">
      <div class="icon">{piece?.armor ?? ''}</div>
      <div class="content">
        <div class="label">{piece?.name ?? ''}</div>
        <!-- banes always, as on the paper sheet; boons only on the rare piece that gives any -->
        {#if piece?.boons?.length}<p>{t('Item.Boons')}: <strong>{piece.boons.join(', ')}</strong></p>{/if}
        <p>{t('Item.Banes')}: <strong>{(piece?.banes ?? []).join(', ')}</strong></p>
      </div>
    </div>
  {/each}
</div>
