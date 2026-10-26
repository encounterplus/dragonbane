<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const model = $derived(snapshot.model)
  const portrait = $derived(hero.resolvePath(model.image))

  /** The hero's kin and profession, which open their library entries. */
  const origins = $derived([
    { label: 'Kin', entry: model.data.kin },
    { label: 'Profession', entry: model.data.profession }
  ])

  function open(event: MouseEvent, reference: string) {
    event.preventDefault()
    EP.open(reference)
  }
</script>

<div class="title-special">
  {#if portrait}<img alt="portrait" src={portrait}>{/if}
  <h2>{model.name ?? ''}</h2>
</div>

<div>
  {#each origins as { label, entry }}
    <div class="field">
      <div class="label">{label}</div>
      <div class="value">
        {#if entry?.reference}
          <a href={entry.reference} onclick={(event) => open(event, entry.reference!)}>{entry.name ?? ''}</a>
        {:else}
          {entry?.name ?? ''}
        {/if}
      </div>
    </div>
  {/each}
</div>
