type TObjParameterList = {
  resourceId: string
  category?: string
}

type TSnapshot = {
  snapshotName: string
  commitId: string
  streamId: string
  userId?: string
  snapshotList: any[]
}
export async function getObjParameterList(params: TObjParameterList) {
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()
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
  const url = `${NUXT_PUBLIC_API_WBE}/sp/objects/objParameterList?${queryString}`

  const res = await fetch(url)
  const body = (await res.json()) as {
    err?: boolean | string
    message?: string
    code?: number
    success?: boolean
    data?: { headerVOList: any; parameterData: any }
  }
  if (body.data) {
    const data = body.data as { headerVOList: any; parameterData: any }
    return data
  } else {
    return { headerVOList: [], parameterData: [] }
  }
}

// 新增着色快照
export async function setSnapshot(params: TSnapshot) {
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()
  // 构建包含参数的完整 URL
  const url = `${NUXT_PUBLIC_API_WBE}/sp/snapshot/save`

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  })

  const body = await res.json()
  return body
}

// 查询着色快照
export async function getSnapshot(params: { commitId: string }) {
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()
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
  const url = `${NUXT_PUBLIC_API_WBE}/sp/snapshot/detail?${queryString}`

  const res = await fetch(url)
  const body = await res.json()
  return body.data
}

// 删除着色快照
export async function removeSnapshot(params: { snapshotUid: string }) {
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()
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
  const url = `${NUXT_PUBLIC_API_WBE}/sp/snapshot/remove?${queryString}`

  const res = await fetch(url)
  const body = await res.json()
  return body
}
