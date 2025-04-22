import { useAppStore } from '~/lib/core/helpers/pinia'
export default defineNuxtRouteMiddleware(async (to,from) => {
  if (process.server) {
    return
  }
  if(to.path === from.path) {  //首次进入调用
    const appStore = useAppStore()
    await appStore.handleGetAllDict()
  }
})
