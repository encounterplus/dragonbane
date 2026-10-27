<script lang="ts">
  import type { Hero, HeroSnapshot } from '../lib/hero'
  import { label } from '../lib/labels.svelte'
  import { baseChance, weaponSkillAttributes } from '../lib/rules'
  import { heroAbilities } from '../lib/abilities'
  import RollLink from '../lib/RollLink.svelte'

  let { snapshot }: { hero: Hero, snapshot: HeroSnapshot } = $props()

  const view = $derived(snapshot.view.data)

  /** The skills above their base chance, by name: core skills know their attribute, weapon skills
   *  take theirs from the rules. Each level rolls the skill, as in an NPC's stat block. */
  const trained = $derived.by(() => {
    const scores: Record<string, number | undefined> = view.attributes ?? {}
    const core = Object.entries(view.coreSkills ?? {}).map(([key, skill]: [string, any]) => ({
      name: skill?.name || label('CoreSkill', key),
      attribute: skill?.attribute,
      level: skill?.level ?? 0
    }))
    const weapon = Object.entries(view.weaponSkills ?? {}).map(([key, skill]: [string, any]) => ({
      name: skill?.name || label('WeaponSkill', key),
      attribute: weaponSkillAttributes[key as keyof typeof weaponSkillAttributes],
      level: skill?.level ?? 0
    }))
    return [...core, ...weapon]
      .filter(({ attribute, level }) => level > baseChance(scores[attribute]))
      .sort((a, b) => a.name.localeCompare(b.name))
  })

  // the hero's own, then those kin and profession give, as in the Abilities tab
  const abilities = $derived(heroAbilities(view).filter(({ name }) => name))
</script>

<div class="box summary">
  <div class="header">
    <h2 class="title">Summary</h2>
  </div>
  <div class="content">
    <h5>Trained Skills</h5>
    <p>
      {#each trained as skill, index}
        {#if index}{', '}{/if}{skill.name} <RollLink formula="1d20" label={skill.name}>{skill.level}</RollLink>
      {/each}
    </p>

    <h5>Abilities</h5>
    <p>
      {#each abilities as ability, index}
        {#if index}{', '}{/if}{#if ability.reference}<a href={ability.reference}>{ability.name}</a>{:else}{ability.name}{/if}
      {/each}
    </p>
  </div>
  <div class="footer"></div>
</div>
