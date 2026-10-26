/*
 * ep-ui.js — UI over the Encounter+ sheet SDK (experimental).
 *
 * The SDK, ep.js, draws nothing of its own. This script adds the UI it can offer, and loads after
 * it: for now a search dialog for `EP.pick` in a browser, which has no library list, set as the
 * SDK's picker. A view that wants its own look leaves the script out and passes its own picker to
 * `EP.configure`, or lists entries with `EP.query`. In the app `EP.pick` is the app's library
 * list, whatever is loaded.
 *
 * During development the working copy lives in the Dragonbane system (`scripts/ep-ui.js`), beside
 * ep.js; it moves into the app bundle, `/_app/js/ep-ui.js`, with it.
 */
(() => {
  'use strict'

  const EP = window.EP
  if (!EP) {
    console.warn('ep-ui.js: load ep.js first')
    return
  }

  // MARK: Picking in a browser

  /**
   * A plain search dialog over `EP.query`, for browsers, which have no library list. Resolves
   * with the entry picked, in a list, or an empty one when it is closed.
   */
  function pickInDialog({ entity }) {
    return new Promise((resolve) => {
      const dialog = document.createElement('dialog')
      dialog.className = 'ep-pick'
      dialog.innerHTML = '<article><header><input type="search" autocomplete="off"></header><ul></ul><footer><button type="button" class="secondary">Cancel</button></footer></article>'
      const input = dialog.querySelector('input')
      const list = dialog.querySelector('ul')
      input.placeholder = `Search ${EP.t(entity)}`
      let picked = []
      let searching = 0

      async function search() {
        const current = ++searching
        const entries = await EP.query({ entity, search: input.value, limit: 50 }).catch(() => [])
        if (current !== searching) {
          return
        }
        list.replaceChildren(...entries.map((entry) => {
          const item = document.createElement('li')
          const link = document.createElement('a')
          link.href = '#'
          link.textContent = entry.source ? `${entry.name} (${entry.source})` : entry.name
          link.addEventListener('click', (event) => {
            event.preventDefault()
            picked = [entry]
            dialog.close()
          })
          item.append(link)
          return item
        }))
      }

      let delay = null
      input.addEventListener('input', () => {
        clearTimeout(delay)
        delay = setTimeout(search, 200)
      })
      dialog.querySelector('button').addEventListener('click', () => dialog.close())
      dialog.addEventListener('close', () => {
        dialog.remove()
        resolve(picked)
      })

      document.body.append(dialog)
      dialog.showModal()
      search()
    })
  }

  // MARK: Entry point

  EP.configure({ picker: pickInDialog })
})()
