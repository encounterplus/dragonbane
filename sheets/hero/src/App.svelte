<script lang="ts">
  import { hero } from './lib/hero'
  import { loadLabels } from './lib/labels.svelte'
  import { section, openSection } from './lib/section.svelte'
  import Header from './components/Header.svelte'
  import Attributes from './components/Attributes.svelte'
  import Pools from './components/Pools.svelte'
  import Combat from './components/Combat.svelte'
  import Skills from './components/Skills.svelte'
  import Items from './components/Items.svelte'
  import Spells from './components/Spells.svelte'
  import Notes from './components/Notes.svelte'
  import Footer from './components/Footer.svelte'
  import Status from './components/Status.svelte'

  // the sheet renders from the store's snapshots; inputs write through `field` and the store
  if (hero) {
    loadLabels(hero)
  }

  const sections = [
    { id: 'main', title: 'Main', component: Combat },
    { id: 'skills', title: 'Skills', component: Skills },
    { id: 'items', title: 'Items', component: Items },
    { id: 'spells', title: 'Spells', component: Spells }
  ]

  $effect(() => {
    document.title = $hero?.model.name || 'Hero'
  })
</script>

{#if hero && $hero}
  <main id="hero" class="container-fluid">
    <Header {hero} snapshot={$hero} />
    <Attributes {hero} snapshot={$hero} />
    <Pools {hero} snapshot={$hero} />

    <hr>
    <div class="menu" role="tablist">
      {#each sections as { id, title }}
        <button
          class="menu-item"
          role="tab"
          id="tab-{id}"
          aria-controls={id}
          aria-selected={section.open === id}
          onclick={() => openSection(id)}
        >{title}</button>
      {/each}
    </div>
    <hr>

    {#each sections as { id, component: Section }}
      <section {id} class="collapse" class:visible={section.open === id}>
        <Section {hero} snapshot={$hero} />
      </section>
    {/each}

    <hr>
    <Notes {hero} snapshot={$hero} />
    <Footer {hero} snapshot={$hero} />
  </main>
  <Status {hero} snapshot={$hero} />
{:else}
  <main class="container">
    <p>No hero: the sheet's address needs <code>?id=&lt;hero-id&gt;</code>.</p>
  </main>
{/if}
