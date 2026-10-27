<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import Origins from './Origins.svelte'
  import Pools from './Pools.svelte'
  import Summary from './Summary.svelte'
  import Combat from './Combat.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /**
   * The figures the transforms compute; `short` fits the narrow column of a wide sheet, `shortest`
   * a third of a medium one.
   */
  const figures = $derived([
    { label: 'Damage Bonus STR', short: 'Dmg Bonus STR', shortest: 'STR Bonus', value: bonus(view.damageBonusStr) },
    { label: 'Damage Bonus AGL', short: 'Dmg Bonus AGL', shortest: 'AGL Bonus', value: bonus(view.damageBonusAgl) },
    { label: 'Movement', short: 'Movement', shortest: 'Move', value: view.movement ?? view.kin?.movement }
  ])

  /** A damage bonus as the rulebook writes it: the transform's `d4` as `+D4`, its `—` as is. */
  function bonus(dice: string | undefined) {
    return dice && /^d\d+$/i.test(dice) ? `+${dice.toUpperCase()}` : dice
  }
</script>

<!-- Origins: in the header instead on a phone and a medium sheet; HP, WP and the figures: three columns on a
     wide sheet (default.css) -->
<Origins {hero} {snapshot} />

<div class="vitals">
  <Pools {hero} {snapshot} />
  <div class="figures">
    {#each figures as figure}
      <div class="field">
        <div class="label" title={figure.label}>
          <span class="full">{figure.label}</span>
          <span class="short" aria-hidden="true">{figure.short}</span>
          <span class="shortest" aria-hidden="true">{figure.shortest}</span>
        </div>
        <div class="value">{figure.value ?? ''}</div>
      </div>
    {/each}
  </div>
</div>

<Summary {hero} {snapshot} />
<Combat {hero} {snapshot} />
