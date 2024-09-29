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

interface Simatincs {
  name: string
  detail: string
  projectId: string
  level: number
  id?: string
}

export type { Simatincs }

export async function getSimatincsList(data: FilterCondition) {
  const url = ``
  const res = await fetchService.post<Response<Array<Simatincs>>>(url, data)
  if (res.success) {
    return res.data
  } else {
    return []
  }
}

export async function addSimatincs(data: Simatincs) {
  const url = ``
  const res = await fetchService.post<Response<string>>(url, data)
  return res.success
}

export async function deleteSimtincsByIds(ids: Array<string>) {
  const url = ``
  const res = await fetchService.post<Response<string>>(url, { ids })
  return res.success
}

export async function updateSimatincs(data: Simatincs) {
  const url = ``
  const res = await fetchService.post<Response<string>>(url, data)
  return res.success
}
