<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { label, t } from '../lib/labels.svelte'
  import Markdown from '../lib/Markdown.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the description and notes as the app renders them (`descrHTML`, `notesHTML`: the transforms)
  const view = $derived(snapshot.view as Record<string, any>)

  const ages = ['young', 'adult', 'old']
</script>

<div class="background">
  <label class="memento wide">
    {t('Hero.Player')}
    <input type="text" use:field={{ store: hero, path: 'data.player' }}>
  </label>

  <label class="memento age">
    Age
    <select use:field={{ store: hero, path: 'data.age' }}>
      <option value=""></option>
      {#each ages as age}
        <option value={age}>{label('Age', age)}</option>
      {/each}
    </select>
  </label>

  <label class="memento">
    {t('Hero.Weakness')}
    <input type="text" use:field={{ store: hero, path: 'data.weakness' }}>
  </label>

  <label class="memento wide">
    Appearance
    <input type="text" use:field={{ store: hero, path: 'data.appearance' }}>
  </label>

  <label class="memento wide">
    {t('Hero.Memento')}
    <input type="text" use:field={{ store: hero, path: 'data.memento' }}>
  </label>
</div>

<Markdown html={view.descrHTML} />

{#if view.notesHTML}
  <h3>{t('Common.Notes')}</h3>
  <Markdown html={view.notesHTML} />
{/if}
