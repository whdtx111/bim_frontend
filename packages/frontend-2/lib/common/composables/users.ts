import { useQuery } from '@vue/apollo-composable'
import { UserSearchQueryVariables } from '~~/lib/common/generated/gql/graphql'
import { userSearchQuery } from '~~/lib/common/graphql/queries'

export function useUserSearch(params: { variables: Ref<UserSearchQueryVariables> }) {
  const { variables } = params
  const { result, variables: usedVariables } = useQuery(
    userSearchQuery,
    variables,
    () => ({
      debounce: 300,
      enabled: (variables.value.query || '').length >= 3
    })
  )

  return {
    userSearch: result,
    searchVariables: usedVariables
  }
}

// 查询用户信息
export async function userByPhoneNameEmail(params: { str: string }) {
  const currentParams: Record<string, string> = {
    ...params
  }
  // 将参数添加到 URL 查询字符串中
  const queryString = Object.keys(currentParams)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
    )
    .join('&')

  // 构建包含参数的完整 URL
  const url = `http://10.5.58.132:30318/sp/user/userByPhoneNameEmail?${queryString}`
  const res = await fetch(url)
  const body = await res.json()
  return body
}
