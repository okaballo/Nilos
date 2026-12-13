// Runs before the router starts: opening or refreshing the site begins at the top of the page.
// Only the browser's own back and forward buttons return to where you were.
const how = performance.getEntriesByType('navigation')[0]?.type
if (how !== 'back_forward') sessionStorage.removeItem('react-router-scroll-positions')
if (how === 'reload') {
  // Forget "#artists" and the like, or the page would jump back down to that section.
  history.replaceState(history.state, '', location.pathname + location.search)
  history.scrollRestoration = 'manual'
}
