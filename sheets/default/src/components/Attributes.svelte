<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { t } from '../lib/labels'
  import { conditions } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // two rows of three, each attribute with the condition that weakens it; the mental conditions
  // and Exhausted are drawn as diamonds. Over the dragon panel's rings, with the short labels: a
  // three-ring panel per row on a phone, all six on one panel wider (default.css).
  const rows = [conditions.slice(0, 3), conditions.slice(3)]
  const diamonds = new Set(['exhausted', 'angry', 'scared', 'disheartened'])
</script>

<div class="attribute-panel">
  <div class="rings">
    <!-- an image, not a background: WebKit decodes a large background after the first paint, so
         the panel would appear a moment after the sheet on every load; `sync` decodes it in time -->
    <img src="/systems/dragonbane/images/attributes-panel.webp" alt="" decoding="sync">
    {#each rows as row}
      <div class="attributes">
        {#each row as { attribute, condition, label, short }}
          <div class="attribute">
            <div class="name">{t(`Attribute.${attribute.toUpperCase()}`)}</div>
            <!-- written in the ring's hole, in the hand the score was drawn in (default.css) -->
            <div class="score">
              <input
                type="number"
                inputmode="numeric"
                min="3"
                max="18"
                aria-label={t(`Attribute.${attribute.toUpperCase()}`)}
                use:EP.field={{ store: hero, path: `data.attributes.${attribute}` }}
              >
            </div>
            <div class="condition">
              <input
                id={condition}
                type="checkbox"
                class:diamond={diamonds.has(condition)}
                use:EP.field={{ store: hero, path: `data.conditions.${condition}` }}
              >
              <label for={condition} title={t(label)}>
                <span class="full">{t(label)}</span>
                <span class="short" aria-hidden="true">{t(short)}</span>
              </label>
            </div>
          </div>
        {/each}
      </div>
    {/each}
  </div>
</div>
