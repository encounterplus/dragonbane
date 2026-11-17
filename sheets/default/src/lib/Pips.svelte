<script lang="ts">
  // A count drawn across checkboxes, as `EP.bind`'s `data-count`: the first `value` are ticked;
  // ticking one sets the count to it, unticking the last ticked lowers it by one. Boxes past
  // `max` are disabled.
  interface Props {
    value?: number
    boxes: number
    max?: number
    diamond?: boolean
    onchange: (count: number) => void
  }

  let { value = 0, boxes, max, diamond = false, onchange }: Props = $props()
</script>

<div class="checkbox-group">
  {#each { length: boxes } as _, index}
    <input
      type="checkbox"
      class:diamond
      checked={index < value}
      disabled={max !== undefined && index >= max}
      onchange={(event) => {
        // Svelte writes `checked` only when `index < value` flips, so a box that keeps its state
        // (unticking the 2nd of 5 sets the count to 2) would be left as the browser toggled it:
        // put it back to what was drawn and let the new count redraw it.
        event.currentTarget.checked = index < value
        onchange(index + 1 === value ? index : index + 1)
      }}
    >
  {/each}
</div>
