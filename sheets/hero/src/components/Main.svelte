<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import Origins from './Origins.svelte'
  import Pools from './Pools.svelte'
  import Summary from './Summary.svelte'
  import Combat from './Combat.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /** The figures the transforms compute; `short` fits the narrow column of a wide sheet. */
  const figures = $derived([
    { label: 'Damage Bonus STR', short: 'Dmg Bonus STR', value: view.damageBonusStr },
    { label: 'Damage Bonus AGL', short: 'Dmg Bonus AGL', value: view.damageBonusAgl },
    { label: 'Movement', short: 'Movement', value: view.movement ?? view.kin?.movement }
  ])
</script>

<Origins {hero} {snapshot} />

<!-- HP, WP and the figures: three columns on a wide sheet (default.css) -->
<div class="vitals">
  <Pools {hero} {snapshot} />
  <div class="figures">
    {#each figures as figure}
      <div class="field">
        <div class="label" title={figure.label}>
          <span class="full">{figure.label}</span>
          <span class="short" aria-hidden="true">{figure.short}</span>
        </div>
        <div class="value">{figure.value ?? ''}</div>
      </div>
    {/each}
  </div>
</div>

<Summary {hero} {snapshot} />
<Combat {hero} {snapshot} />
