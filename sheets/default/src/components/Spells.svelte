<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { label, t, tf } from '../lib/labels'
  import { bracketed, joined } from '../lib/format'

  let { hero, snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  // the view's list, with the range in the user's units (`rangeText`, from the transforms); its
  // positions are the model's
  const spells = $derived<any[]>(snapshot.view.data.spells ?? [])

  function details(spell: any) {
    const range = joined([spell.rangeText, bracketed(spell.rangeType && label('SpellRange', spell.rangeType))], ' ')
    return joined([
      label('SpellSchool', spell.school),
      spell.magicTrick === true ? t('Spell.MagicTrick') : spell.rank != null && tf('Hero.RankValue', { rank: spell.rank }),
      label('SpellCastingTime', spell.castingTime),
      label('SpellDuration', spell.duration),
      range,
      spell.requirement && tf('Hero.RequiresValue', { requirement: spell.requirement })
    ])
  }
</script>

<h4>{t('Common.Spells')}</h4>

<div class="box">
  <table class="fancy striped inverse">
    <thead>
      <tr>
        <th class="text-center">{t('Hero.Grimoire')}</th>
        <th class="text-center"><abbr title={t('Hero.Prepared')}>{t('Hero.PreparedShort')}</abbr></th>
      </tr>
    </thead>
    <tbody>
      <tr><td colspan="1"></td></tr>
      {#each spells as spell, index}
        <tr>
          <td>
            <strong>{spell.name}</strong>
            <p>{details(spell)}</p>
          </td>
          <td class="text-center">
            <input type="checkbox" use:EP.field={{ store: hero, path: `data.spells[${index}].prepared` }}>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <footer></footer>
</div>
