<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { field } from '../lib/field'
  import { t } from '../lib/labels.svelte'
  import { conditions } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // two rows of three, each attribute with the condition that weakens it; the mental conditions
  // and Exhausted are drawn as diamonds. A wide sheet lays all six over the panel's rings, with
  // the short labels (default.css).
  const rows = [conditions.slice(0, 3), conditions.slice(3)]
  const diamonds = new Set(['exhausted', 'angry', 'scared', 'disheartened'])
</script>

<div class="attribute-panel">
  <div class="rings">
    {#each rows as row}
      <div class="attributes">
        {#each row as { attribute, condition, label, short }}
          <div class="attribute">
            <div class="name">{t(`Attribute.${attribute.toUpperCase()}`)}</div>
            <div class="score">{snapshot.view.data.attributes?.[attribute] ?? '0'}</div>
            <div class="condition">
              <input
                id={condition}
                type="checkbox"
                class:diamond={diamonds.has(condition)}
                use:field={{ store: hero, path: `data.conditions.${condition}` }}
              >
              <label for={condition} title={label}>
                <span class="full">{label}</span>
                <span class="short" aria-hidden="true">{short}</span>
              </label>
            </div>
          </div>
        {/each}
      </div>
    {/each}
  </div>
</div>
