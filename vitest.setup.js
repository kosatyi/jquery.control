import jQuery from 'jquery'

globalThis.jQuery = jQuery
globalThis.$ = jQuery

if (typeof window !== undefined) {
  Object.assign(window, { jQuery, $: jQuery })
}
