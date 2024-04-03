import { defineNuxtPlugin } from '#app'
import vjmap from 'vjmap'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      vjmap
    }
  }
})
