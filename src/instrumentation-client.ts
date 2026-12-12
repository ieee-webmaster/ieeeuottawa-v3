// Next reports navigation intent before a slow destination replaces the current page.
export let navigationId = 0

export function onRouterTransitionStart() {
  navigationId++
}
