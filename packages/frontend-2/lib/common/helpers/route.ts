import { LocationQueryRaw } from 'vue-router'
import { serializeHashState } from '~~/lib/common/composables/url'
import { ViewerHashStateKeys } from '~~/lib/viewer/composables/setup/urlHashState'
import { isMobileDevice } from '~/lib/common/helpers/utils'
import boolean from 'async-validator/dist-types/validator/boolean'

export const homeRoute = '/'
export const loginRoute = '/authn/login'
export const platformRoute = '/platformMgt'
export const registerRoute = '/authn/register'
export const forgottenPasswordRoute = '/authn/forgotten-password'
export const onboardingRoute = '/onboarding'
export const downloadManagerRoute = '/download-manager'
export const projectRoute = (id: string) => `/dacp/${id}`
// export const projectRoute = (id: string) => `/projects/${id}`

export const modelRoute = (
  projectId: string,
  resourceIdString: string,
  hashState?: Partial<Record<ViewerHashStateKeys, string>>,
  isVip?: boolean
) => {
  const modelType = isVip
    ? 'modelsMobile'
    : isMobileDevice()
    ? 'modelsMobile'
    : 'models'
  return `/dacp/${projectId}/${modelType}/${encodeURIComponent(resourceIdString)}${
    hashState ? serializeHashState(hashState) || '' : ''
  }`
}

export const modelVersionsRoute = (projectId: string, modelId: string) =>
  `/dacp/${projectId}/models/${modelId}/versions`
export const allProjectModelsRoute = (projectId: string) => `/dacp/${projectId}/models`
export const projectDiscussionsRoute = (projectId: string) =>
  `/dacp/${projectId}/discussions`

/**
 * TODO: Page doesn't exist
 */
export const userProfileRoute = (userId: string) => `/profile/${userId}`

const buildNavigationComposable = (route: string) => () => {
  const router = useRouter()
  return (params?: { query?: LocationQueryRaw }) => {
    const { query } = params || {}
    return router.push({ path: route, query })
  }
}

export const useNavigateToHome = buildNavigationComposable(homeRoute)
export const useNavigateToLogin = buildNavigationComposable(loginRoute)
export const useNavigateToPlatform = buildNavigationComposable(platformRoute)
export const useNavigateToRegistration = buildNavigationComposable(registerRoute)
export const useNavigateToForgottenPassword =
  buildNavigationComposable(forgottenPasswordRoute)

export const useNavigateToProject = () => {
  const router = useRouter()
  return (params: { query?: LocationQueryRaw; id: string }) => {
    const { query, id } = params || {}
    return router.push({ path: projectRoute(id), query })
  }
}
