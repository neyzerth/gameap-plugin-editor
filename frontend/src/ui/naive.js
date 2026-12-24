// Access to naive-ui as exposed by the panel (window.NaiveUI in
// web/frontend/js/plugins/loader.js). The plugin SDK only externalizes
// vue/vue-router/pinia/axios/@gameap/ui, so naive components must be read
// from the global instead of imported (importing naive-ui would bundle the
// whole library into the plugin).
export function naive() {
  return (typeof window !== 'undefined' && window.NaiveUI) || {}
}
