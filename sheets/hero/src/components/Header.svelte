<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const model = $derived(snapshot.model)
  const portrait = $derived(hero.resolvePath(model.image))
</script>

<div class="title-special" class:no-portrait={!portrait}>
  {#if portrait}<img alt="portrait" src={portrait}>{/if}
  <h2>{model.name ?? ''}</h2>
</div>
