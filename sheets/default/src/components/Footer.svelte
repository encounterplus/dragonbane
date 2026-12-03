<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { t } from '../lib/labels'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the template's footer.html: token, source and location, tags
  const view = $derived(snapshot.view as Record<string, any>)
  const token = $derived(hero.resolvePath(view.token as string | undefined))

  /** The app formats source and location as a Markdown link, `[SRD v2.0](/source/srd-2-0)`; plain text stays a name. */
  function link(markdown: string | undefined) {
    const match = /^\[(.*)\]\(([^)]*)\)$/.exec(markdown ?? '')
    return match ? { name: match[1], reference: match[2] } : { name: markdown }
  }
  const source = $derived(link(view.sourceFormatted))
  const location = $derived(link(view.locationFormatted || t('Common.System')))

  function open(event: MouseEvent, reference: string) {
    event.preventDefault()
    EP.open(reference)
  }
</script>

{#snippet named(entry: { name?: string, reference?: string })}
  {#if entry.reference}<a href={entry.reference} onclick={(event) => open(event, entry.reference!)}>{entry.name ?? ''}</a>{:else}{entry.name ?? ''}{/if}
{/snippet}

<footer>
  <div class="source">
    {#if token}
      <a href={token} target="_blank"><img src={token} alt={t('Common.Token')}></a>
    {/if}
    <div>
      <p>
        {#if view.sourceFormatted}<strong>{t('Common.Source')}:</strong> {@render named(source)}<br>{/if}
        <strong>{t('Common.Location')}:</strong> {@render named(location)}
      </p>
    </div>
  </div>

  {#if view.tags?.length}
    <div class="tags">
      {#each view.tags as tag}
        <span class="tag">{tag}</span>
      {/each}
    </div>
  {/if}
</footer>
