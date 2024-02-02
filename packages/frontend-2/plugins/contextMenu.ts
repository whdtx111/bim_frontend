// plugins imengyu/vue3-context-menu
import { defineNuxtPlugin } from '#app'
import '@imengyu/vue3-context-menu/lib/vue3-context-menu.css'
import '~~/assets/css/public.css'
import ContextMenu from '@imengyu/vue3-context-menu'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(ContextMenu)
})
