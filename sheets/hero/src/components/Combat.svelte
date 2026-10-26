<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { label } from '../lib/labels.svelte'
  import { joined } from '../lib/format'
  import { addFromLibrary } from '../lib/library'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /** The figures the transforms compute. */
  const figures = $derived([
    { label: 'Movement', value: view.movement ?? view.kin?.movement },
    { label: 'Damage Bonus STR', value: view.damageBonusStr },
    { label: 'Damage Bonus AGL', value: view.damageBonusAgl }
  ])

  const armor = $derived([
    { kind: 'body', piece: view.armor },
    { kind: 'helmet', piece: view.helmet }
  ])

  /** What a weapon copied from the library keeps. */
  const weaponKeys = ['skill', 'grip', 'range', 'damage', 'durability', 'features', 'descr']
</script>

<div>
  {#each figures as figure}
    <div class="field">
      <div class="label">{figure.label}</div>
      <div class="value">{figure.value ?? ''}</div>
    </div>
  {/each}
</div>

<div class="box">
  <table class="fancy striped inverse">
    <thead>
      <tr>
        <th class="text-center">Weapons</th>
        <th class="text-center">Skill</th>
        <th class="text-center">Dmg</th>
        <th class="text-center">Bkn</th>
      </tr>
    </thead>
    <tbody>
      {#each view.weapons ?? [] as weapon, index}
        <tr>
          <td>
            <strong>{#if weapon.reference}<a href={weapon.reference}>{weapon.name}</a>{:else}{weapon.name}{/if}</strong>
            <p>{joined([label('ItemGrip', weapon.grip), weapon.range && `Range ${weapon.range}`, weapon.durability != null && `Durability ${weapon.durability}`])}</p>
          </td>
          <td class="text-center">{view.weaponSkills?.[weapon.skill]?.level ?? ''}</td>
          <td class="text-center">{weapon.damage ?? ''}</td>
          <td class="text-center">
            <input type="checkbox" use:field={{ store: hero, path: `data.weapons[${index}].broken` }}>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <div class="actions">
    <button class="outline" onclick={() => addFromLibrary(hero, 'data.weapons', weaponKeys)}>Add weapon</button>
  </div>
  <footer></footer>
</div>

<div>
  {#each armor as { kind, piece }}
    <div class="armor {kind}">
      <div class="icon">{piece?.armor ?? ''}</div>
      <div class="content">
        <div class="label">{piece?.name ?? ''}</div>
        <p>Banes: <strong>{(piece?.banes ?? []).join(', ')}</strong></p>
      </div>
    </div>
  {/each}
</div>
