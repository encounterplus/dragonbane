<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { label, t } from '../lib/labels'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const model = $derived(snapshot.model)
  const portrait = $derived(hero.resolvePath(model.image))

  // beside the name on a medium sheet, as lines on the character sheet: kin, profession and age on
  // the left, player, weakness and appearance on the right (default.css); Main and Background show
  // them on every width
  const origins = $derived([
    { label: t('Entity.Kin'), entry: model.data.kin },
    { label: t('Entity.Profession'), entry: model.data.profession },
    { label: t('Hero.Age'), entry: { name: model.data.age ? label('Age', model.data.age) : '' } }
  ])
  const traits = $derived([
    { label: t('Hero.Player'), text: model.data.player ?? '' },
    { label: t('Hero.Weakness'), text: model.data.weakness ?? '' },
    { label: t('Hero.Appearance'), text: model.data.appearance ?? '' }
  ])

  function open(event: MouseEvent, reference: string) {
    event.preventDefault()
    EP.open(reference)
  }
</script>

<div class="title-special" class:no-portrait={!portrait}>
  {#if portrait}<img alt={t('Hero.Portrait')} src={portrait}>{/if}
  <h2>{model.name ?? ''}</h2>
</div>

<!-- kin and profession under the name, as on the hero card (views/hero.html), only on a phone
     (default.css) -->
<p class="origins origins-line text-center">
  {#each [model.data.kin, model.data.profession].filter((entry) => entry?.name) as entry, index}
    {#if index > 0}<span aria-hidden="true">{' · '}</span>{/if}
    {#if entry?.reference}
      <a href={entry.reference} onclick={(event) => open(event, entry.reference!)}>{entry.name}</a>
    {:else}
      {entry?.name}
    {/if}
  {/each}
</p>

<dl class="identity identity-origins">
  {#each origins as { label, entry }}
    <div>
      <dt>{label}</dt>
      <dd>
        {#if entry && 'reference' in entry && entry.reference}
          <a href={entry.reference} onclick={(event) => open(event, entry.reference!)}>{entry.name ?? ''}</a>
        {:else}
          {entry?.name ?? ''}
        {/if}
      </dd>
    </div>
  {/each}
</dl>

<dl class="identity identity-traits">
  {#each traits as { label, text }}
    <div>
      <dt>{label}</dt>
      <dd title={text}>{text}</dd>
    </div>
  {/each}
</dl>
