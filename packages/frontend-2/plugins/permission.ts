import { defineNuxtPlugin } from '#app'
import { useUserStore } from '~/store/user'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('permission', {
    mounted(el, binding) {
      const { value } = binding
      const userStore = useUserStore() // 获取 Pinia store
      if (value && value instanceof Array && value.length > 0) {
        const hasPermission = userStore.hasPermission(value)
        console.log('value', value)
        console.log('hasPermission', hasPermission)
        if (!hasPermission) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      } else {
        throw new Error(`需要指定权限，例如 v-permission="['dataTemplate:1,2']"`)
      }
    }
  })
})
