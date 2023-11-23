type TObjParameterList = {
  resourceId: string
  category?: string
}

type TSnapshot = {
  resourceId: string
  category?: string
}

export async function getObjParameterList(params: TObjParameterList) {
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
  const url = `http://10.5.58.132:30318/sp/objects/objParameterList?${queryString}`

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
  const currentParams: Record<string, string> = {
    ...params
  }

  // 构建包含参数的完整 URL
  const url = `http://10.5.120.150:80/sp/snapshot/save`

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  })
  console.log('res====>', res)

  // if (body.data) {
  //   const data = body.data as { headerVOList: any; parameterData: any }
  //   return data
  // } else {
  //   return { headerVOList: [], parameterData: [] }
  // }
}
