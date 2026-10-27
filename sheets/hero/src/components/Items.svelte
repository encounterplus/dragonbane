<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { t } from '../lib/labels.svelte'
  import Markdown from '../lib/Markdown.svelte'
  import { addFromLibrary } from '../lib/library'
  import RemoveButton from '../lib/RemoveButton.svelte'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the transforms group the items (`standard`, `container`); each keeps its model `path`
  const items = $derived<any[]>(snapshot.view.data.items?.standard ?? [])

  /** What an item copied from the library keeps. */
  const itemKeys = ['weight', 'descr']

  const coins = [
    { label: 'Currency.Gold', path: 'data.currency.gp' },
    { label: 'Currency.Silver', path: 'data.currency.sp' },
    { label: 'Currency.Copper', path: 'data.currency.cp' }
  ]

  /** The items' weight against the limit the transforms compute. */
  const load = $derived((snapshot.model.data.items ?? [])
    .reduce((sum, item) => sum + (item.weight ?? 0), 0))
  const limit = $derived<number | undefined>(snapshot.view.data.carryweight)
</script>

<div class="purse">
  {#each coins as coin}
    <div class="field swirls">
      <div class="label">{t(coin.label)}</div>
      <div class="value">
        <input type="number" min="0" use:field={{ store: hero, path: coin.path }}>
      </div>
    </div>
  {/each}
</div>

<p class="encumbrance">
  Encumbrance: <span class:over={limit !== undefined && load > limit}>{load} / {limit ?? ''}</span>
</p>

<div class="box">
  <table class="fancy striped inverse">
    <thead>
      <tr>
        <th class="text-center">Inventory</th>
        <th class="text-center">Wgt</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
    <tr><td colspan="2"></td></tr>
      {#each items as item (item.path)}
        <tr>
          <td>
            <strong>{item.name}</strong>
            <Markdown html={item.descrHTML} />
          </td>
          <td class="text-center">{item.weight ?? ''}</td>
          <td class="text-center">
            <RemoveButton name={item.name} onremove={() => hero.remove(item.path).catch(() => {})} />
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <div class="actions">
    <button class="outline" onclick={() => addFromLibrary(hero, 'data.items', itemKeys)}>Add item</button>
  </div>
  <footer></footer>
</div>
