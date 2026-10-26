<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import Pips from '../lib/Pips.svelte'
  import { field } from '../lib/field'
  import { t } from '../lib/labels.svelte'
  import { shiftRest } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  const view = $derived(snapshot.view.data)

  /** Pips drawn for a pool: the most a hero has, those past the maximum disabled. */
  const boxes = 20

  // refusals reach the status line through the store's error event
  function set(path: string, value: number) {
    hero.set(path, value).catch(() => {})
  }

  function rest() {
    hero.update(shiftRest).catch(() => {})
  }
</script>

<div class="row pools">
  <div>
    <div class="stone-box">
      <div class="content">
        <div class="hp-compact">
          <div class="label">{t('Common.WillpowerPoints')}</div>
          <div class="value">
            <input type="number" min="0" use:field={{ store: hero, path: 'data.wp.current' }}>
          </div>
          <Pips value={data.wp?.current} max={view.wp?.maximum} {boxes} onchange={(count) => set('data.wp.current', count)} />
        </div>
      </div>
    </div>

    <div class="rest">
      <label>
        <input type="checkbox" use:field={{ store: hero, path: 'data.rest.round' }}>
        Round Rest
      </label>
      <label>
        <input type="checkbox" use:field={{ store: hero, path: 'data.rest.stretch' }}>
        Stretch Rest
      </label>
      <button class="primary outline" onclick={rest}>Shift Rest</button>
    </div>
  </div>

  <div>
    <div class="stone-box stone-box-red">
      <div class="content">
        <div class="hp-compact">
          <div class="label">{t('Common.HitPoints')}</div>
          <div class="value">
            <input type="number" min="0" use:field={{ store: hero, path: 'data.hp.current' }}>
          </div>
          <Pips value={data.hp?.current} max={view.hp?.maximum} {boxes} onchange={(count) => set('data.hp.current', count)} />
        </div>
      </div>
    </div>

    <div class="death-rolls">
      <div class="label-xl">Death Rolls</div>
      <div>
        <div class="label">Successes</div>
        <Pips value={data.deathRolls?.successes} boxes={3} diamond onchange={(count) => set('data.deathRolls.successes', count)} />
      </div>
      <div class="divider">|</div>
      <div>
        <div class="label">Failures</div>
        <Pips value={data.deathRolls?.failures} boxes={3} diamond onchange={(count) => set('data.deathRolls.failures', count)} />
      </div>
    </div>
  </div>
</div>
