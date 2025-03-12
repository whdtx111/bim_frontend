import { defineNuxtPlugin } from '#app'
import { useUserStore } from '~/store/user'
import { useActiveUser } from '~/lib/auth/composables/activeUser'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('permission', {
    async mounted(el, binding) {
      const { value } = binding
      const { activeUser } = useActiveUser() as any
      const userStore = useUserStore() // 获取 Pinia store
      if (value && value instanceof Array && value.length > 0) {
        const hasPermission = userStore.hasPermission(value)
        debugger
        if (!hasPermission) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      } else {
        throw new Error(`需要指定权限，例如 v-permission="['dataTemplate:1,2']"`)
      }
    }
  })
})
