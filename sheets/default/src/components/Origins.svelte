<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { t } from '../lib/labels'

  let { snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const model = $derived(snapshot.model)

  /** The hero's kin and profession, which open their library entries. */
  const origins = $derived([
    { label: t('Entity.Kin'), entry: model.data.kin },
    { label: t('Entity.Profession'), entry: model.data.profession }
  ])

  function open(event: MouseEvent, reference: string) {
    event.preventDefault()
    EP.open(reference)
  }
</script>

<div class="origins fields">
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
