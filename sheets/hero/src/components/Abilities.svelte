<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import Markdown from '../lib/Markdown.svelte'
  import { addFromLibrary } from '../lib/library'
  import { heroAbilities } from '../lib/abilities'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import Spells from './Spells.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the hero's own, then those kin and profession give (lib/abilities)
  const abilities = $derived(heroAbilities(snapshot.view.data))

  /** What an ability copied from the library keeps. */
  const abilityKeys = ['wp', 'descr']
</script>

<div class="box">
  <table class="fancy striped inverse">
    <thead>
      <tr>
        <th class="text-center">Abilities</th>
        <th class="text-center">WP</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr><td colspan="2"></td></tr>
      {#each abilities as ability}
        <tr>
          <td>
            <strong>{#if ability.reference}<a href={ability.reference}>{ability.name}</a>{:else}{ability.name}{/if}</strong>
            {#if ability.origin}<span class="origin">{ability.origin}</span>{/if}
            <Markdown html={ability.descrHTML} />
          </td>
          <td class="text-center">{ability.wp ?? ''}</td>
          <td class="text-center">
            {#if ability.path}<RemoveButton name={ability.name} onremove={() => hero.remove(ability.path).catch(() => {})} />{/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <div class="actions">
    <button class="outline" onclick={() => addFromLibrary(hero, 'data.abilities', abilityKeys, 'Ability')}>Add ability</button>
  </div>
  <footer></footer>
</div>

<Spells {hero} {snapshot} />
