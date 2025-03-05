import { activeUserQuery } from '~~/lib/auth/composables/activeUser'
import { usePostAuthRedirect } from '~~/lib/auth/composables/postAuthRedirect'
import { useApolloClientFromNuxt } from '~~/lib/common/composables/graphql'
import { convertThrowIntoFetchResult } from '~~/lib/common/helpers/graphql'
import { loginRoute } from '~~/lib/common/helpers/route'
import { useUserStore } from '~/store/user'

/**
 * Apply this to a page to prevent unauthenticated access
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const nuxt = useNuxtApp()
  const client = useApolloClientFromNuxt()
  const postAuthRedirect = usePostAuthRedirect()
  const userStore = useUserStore()
  const router = useRouter()
  console.log('process.server', process.server)
  debugger
  const { data } = await client
    .query({
      query: activeUserQuery
    })
    .catch(convertThrowIntoFetchResult)

  // Redirect home, if not logged in
  if (!data?.activeUser?.id) {
    if (process.server && nuxt.ssrContext?.event.node.req.method === 'OPTIONS') {
      // quickfix hack to prevent redirect in OPTIONS
      return
    }
    postAuthRedirect.set(to.fullPath)
    return navigateTo(loginRoute)
  } else {
    const {
      meta: { permissionCodes }
    } = to
    if (permissionCodes?.length) {
      const hasPermission = userStore.hasPermission(permissionCodes)
      debugger
      if (!hasPermission) {
        //return navigateTo('/401')
        //await router.push('/401')
      } else {
        return
      }
    }
  }
  debugger
  return undefined
})
