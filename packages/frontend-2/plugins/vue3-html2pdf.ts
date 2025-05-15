import { defineNuxtPlugin } from '#app'
import Vue3Html2Pdf from 'vue3-html2pdf'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(Vue3Html2Pdf)
})
