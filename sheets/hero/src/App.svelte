<script lang="ts">
  import { hero } from './lib/hero'
  import { loadLabels } from './lib/labels.svelte'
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

  // the sheet renders from the store's snapshots; inputs write through `field` and the store
  if (hero) {
    loadLabels(hero)
  }

  const sections = [
    { id: 'main', title: 'Main', component: Main },
    { id: 'skills', title: 'Skills', component: Skills },
    { id: 'abilities', title: 'Abilities & Spells', component: Abilities },
    { id: 'inventory', title: 'Inventory', component: Items },
    { id: 'background', title: 'Background', component: Background }
  ]

  /** The open section; one remembered from an earlier sheet that no longer exists opens Main. */
  const open = $derived(sections.some(({ id }) => id === section.open) ? section.open : 'main')

  $effect(() => {
    document.title = $hero?.model.name || 'Hero'
  })
</script>

{#if hero && $hero}
  <!-- `sheet` tells it from the hero card (views/hero.html), which shares `#hero` (default.css) -->
  <main id="hero" class="container-fluid sheet">
    <div class="sheet-header">
      <Header {hero} snapshot={$hero} />
      <Attributes {hero} snapshot={$hero} />
    </div>

    <nav class="menu">
      <div class="tabs" role="tablist">
        {#each sections as { id, title }}
          <button
            class="menu-item"
            role="tab"
            id="tab-{id}"
            aria-controls={id}
            aria-selected={open === id}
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
{:else}
  <main class="container">
    <p>No hero: the sheet's address needs <code>?id=&lt;hero-id&gt;</code>.</p>
  </main>
{/if}
