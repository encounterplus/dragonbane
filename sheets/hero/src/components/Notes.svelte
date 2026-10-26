<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { t } from '../lib/labels.svelte'
  import Markdown from '../lib/Markdown.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the description and notes as the app renders them (`descrHTML`, `notesHTML`: the transforms)
  const view = $derived(snapshot.view as Record<string, any>)
</script>

<label class="memento">
  {t('Hero.Memento')}
  <input type="text" use:field={{ store: hero, path: 'data.memento' }}>
</label>

<Markdown html={view.descrHTML} />

{#if view.notesHTML}
  <h3>{t('Common.Notes')}</h3>
  <Markdown html={view.notesHTML} />
{/if}
