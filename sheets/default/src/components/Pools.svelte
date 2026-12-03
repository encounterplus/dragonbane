<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import Pips from '../lib/Pips.svelte'
  import { t } from '../lib/labels'
  import { shiftRest } from '../lib/rules'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  const view = $derived(snapshot.view.data)

  /** Pips drawn for a pool: the most a hero has, those past the maximum disabled. */
  const boxes = 20

  // refusals reach the status line through the store's error event
  function set(path: string, value: number) {
    hero.set(path, value)
  }

  function rest() {
    hero.update(shiftRest)
  }
</script>

<div class="row pools">
  <div>
    <div class="stone-box stone-box-red">
      <div class="content">
        <div class="hp-compact">
          <div class="label">{t('Common.HitPoints')}</div>
          <div class="value">
            <input type="number" min="0" use:EP.field={{ store: hero, path: 'data.hp.current' }}>
          </div>
          <Pips value={data.hp?.current} max={view.hp?.maximum} {boxes} onchange={(count) => set('data.hp.current', count)} />
        </div>
      </div>
    </div>

    <div class="death-rolls">
      <div class="label-xl">{t('Hero.DeathRolls')}</div>
      <div>
        <div class="label">{t('Hero.Successes')}</div>
        <Pips value={data.deathRolls?.successes} boxes={3} diamond onchange={(count) => set('data.deathRolls.successes', count)} />
      </div>
      <div class="divider">|</div>
      <div>
        <div class="label">{t('Hero.Failures')}</div>
        <Pips value={data.deathRolls?.failures} boxes={3} diamond onchange={(count) => set('data.deathRolls.failures', count)} />
      </div>
    </div>
  </div>

  <div>
    <div class="stone-box">
      <div class="content">
        <div class="hp-compact">
          <div class="label">{t('Common.WillpowerPoints')}</div>
          <div class="value">
            <input type="number" min="0" use:EP.field={{ store: hero, path: 'data.wp.current' }}>
          </div>
          <Pips value={data.wp?.current} max={view.wp?.maximum} {boxes} onchange={(count) => set('data.wp.current', count)} />
        </div>
      </div>
    </div>

    <div class="rest">
      <label>
        <input type="checkbox" use:EP.field={{ store: hero, path: 'data.rest.round' }}>
        {t('Hero.RoundRest')}
      </label>
      <label>
        <input type="checkbox" use:EP.field={{ store: hero, path: 'data.rest.stretch' }}>
        {t('Hero.StretchRest')}
      </label>
      <button class="primary outline" onclick={rest}>{t('Hero.ShiftRest')}</button>
    </div>
  </div>
</div>
