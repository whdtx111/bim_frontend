import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

interface FilterCondition {
  [x: string]: any
}

interface Response<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

interface UserProperty {
  category: string
  id?: string
  name?: string
  parameterType: string
  parameters: string
  revitParameters: string
  revitParametersEn: string
  tag: string
  tagColor: string
  type: string
  units: string
  version: string
  [x: string]: any
}

export type { UserProperty, FilterCondition }

export async function getAllUsrPropertyList() {
  const url = `sp/library/getLibrarysParams.do`
  const res = await fetchService.get<Response<Array<UserProperty>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getAllRevitPropertyList() {
  const url = `/sp/backend/getAllEbs.do`
  const res = await fetchService.get<Response<Array<UserProperty>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}
