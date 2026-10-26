<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { t } from '../lib/labels.svelte'
  import { conditions } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // two rows of three, each attribute with the condition that weakens it; the mental conditions
  // and Exhausted are drawn as diamonds
  const rows = [conditions.slice(0, 3), conditions.slice(3)]
  const diamonds = new Set(['exhausted', 'angry', 'scared', 'disheartened'])
</script>

{#each rows as row}
  <div class="attributes">
    {#each row as { attribute, condition, label }}
      <div class="attribute">
        <div class="name">{t(`Attribute.${attribute.toUpperCase()}`)}</div>
        <div class="score">{snapshot.view.data.attributes?.[attribute] ?? ''}</div>
        <div class="condition">
          <input
            id={condition}
            type="checkbox"
            class:diamond={diamonds.has(condition)}
            use:field={{ store: hero, path: `data.conditions.${condition}` }}
          >
          <label for={condition}>{label}</label>
        </div>
      </div>
    {/each}
  </div>
{/each}
