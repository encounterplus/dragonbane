<script lang="ts">
  import type { Hero } from './lib/hero'
  import { t } from './lib/labels'
  import { section, openSection } from './lib/section.svelte'
  import Header from './components/Header.svelte'
  import Attributes from './components/Attributes.svelte'
  import Main from './components/Main.svelte'
  import Skills from './components/Skills.svelte'
  import Items from './components/Items.svelte'
  import Abilities from './components/Abilities.svelte'
  import Background from './components/Background.svelte'
  import Footer from './components/Footer.svelte'
  import Status from './components/Status.svelte'
  import ConfirmDialog from './lib/ConfirmDialog.svelte'

  // the sheet renders from the store's snapshots; inputs write through `EP.field` and the store
  let { hero }: { hero: Hero } = $props()

  const sections = [
    { id: 'main', title: t('Hero.Main'), component: Main },
    { id: 'skills', title: t('Common.Skills'), component: Skills },
    { id: 'abilities', title: t('Hero.AbilitiesAndSpells'), component: Abilities },
    { id: 'inventory', title: t('Hero.Inventory'), component: Items },
    { id: 'background', title: t('Hero.Background'), component: Background }
  ]

  /** The open section; one remembered from an earlier sheet that no longer exists opens Main. */
  const open = $derived(sections.some(({ id }) => id === section.open) ? section.open : 'main')

  $effect(() => {
    document.title = $hero.model.name || t('Entity.Hero')
  })
</script>

<!-- `sheet` tells it from the hero card (views/hero.html), which shares `#hero` (default.css) -->
<main id="hero" class="container-fluid sheet">
  <div class="sheet-header">
    <Header {hero} snapshot={$hero} />
    <Attributes {hero} snapshot={$hero} />
  </div>

  <!-- the tabs; on a narrow sheet a menu that the round button in the corner opens (default.css) -->
  <button class="sections-button" popovertarget="sections" aria-label={t('Hero.Sections')} title={t('Hero.Sections')}>
    <!-- the icon: Lucide's layout-grid (ISC) -->
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  </button>
  <nav class="menu" id="sections" popover="auto">
    <div class="tabs" role="tablist">
      {#each sections as { id, title }}
        <button
          class="menu-item"
          role="tab"
          id="tab-{id}"
          aria-controls={id}
          aria-selected={open === id}
          popovertarget="sections"
          popovertargetaction="hide"
          onclick={() => openSection(id)}
        >{title}</button>
      {/each}
    </div>
  </nav>

  {#each sections as { id, component: Section }}
    <section {id} class="collapse" class:visible={open === id}>
      <Section {hero} snapshot={$hero} />
    </section>
  {/each}

  <hr>
  <Footer {hero} snapshot={$hero} />
</main>
<Status {hero} snapshot={$hero} />
<ConfirmDialog />
