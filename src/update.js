// Installs the offline service worker and moves the app to a new version on
// its own: it checks each time the app comes back to the screen, and reloads
// once the new version is ready. Games are saved after every score, so a
// reload loses nothing.
export function keepUpToDate() {
  if (!('serviceWorker' in navigator)) return
  // On the very first visit the page is already the newest version
  let hadWorker = Boolean(navigator.serviceWorker.controller)
  let pending = false

  // Don't pull the page away while something is being typed or picked
  const busy = () => document.querySelector('input, .sheet') !== null
  const reloadIfFree = () => { if (pending && !busy()) window.location.reload() }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadWorker) { hadWorker = true; return }
    pending = true
    reloadIfFree()
  })

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register(
        `${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return
        reloadIfFree()
        reg.update().catch(() => { /* offline */ })
      })
    } catch (err) {
      console.error('Service worker registration failed', err)
    }
  })
}
