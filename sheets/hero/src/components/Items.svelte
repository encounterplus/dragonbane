<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import Markdown from '../lib/Markdown.svelte'
  import { addFromLibrary } from '../lib/library'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the transforms group the items (`standard`, `container`); each keeps its model `path`
  const items = $derived<any[]>(snapshot.view.data.items?.standard ?? [])

  /** What an item copied from the library keeps. */
  const itemKeys = ['weight', 'descr']
</script>

<div class="box">
  <table class="fancy striped inverse">
    <thead>
      <tr>
        <th class="text-center">Inventory</th>
        <th class="text-center">Wgt</th>
        <th class="text-center">Act</th>
      </tr>
    </thead>
    <tbody>
      {#each items as item (item.path)}
        <tr>
          <td>
            <strong>{item.name}</strong>
            <Markdown html={item.descrHTML} />
          </td>
          <td class="text-center">{item.weight ?? ''}</td>
          <td class="text-center">
            <input type="checkbox" use:field={{ store: hero, path: `${item.path}.active` }}>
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
