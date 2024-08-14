import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

interface EbsItem {
  ebsName: string
  ebsCode: string
  type: string
  auth: string
  status: string
  source: string
  modifyUser?: string
  detail?: string
  id?: number
}

interface FilterCondition {
  [x: string]: any
}

interface Response<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

interface Catogory {
  label: string
  value: string
}

export async function getEbsList(params: FilterCondition) {
  const url = `/sp/library/getAllEbs.do`
  const res = await fetchService.get<Response<Array<EbsItem>>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getEbsDetail(id: number) {
  const url = `/sp/library/getAllEbs.do?id=${id}`
  const res = await fetchService.get<Response<EbsItem>>(url)
  if (res.data) {
    const data = res.data
    // return data
    return {}
  } else {
    return null
  }
}

export async function getCatorogyList() {
  const url = `/sp/library/getAllEbs.do`
  const res = await fetchService.get<Response<Array<Catogory>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function addEbs(params: EbsItem) {
  const url = '/sp/library/addEbs.do'
  const res = await fetchService.post<Response<EbsItem>>(url, params)
  return res.data.id
}

export async function updateEbs(params: EbsItem) {
  const url = '/sp/library/updateEbs.do'
  const res = await fetchService.post<Response<EbsItem>>(url, params)
  return res.success
}
export async function deleteEbs(id: number) {
  const url = `/sp/library/deleteEbs.do?id=${id}`
  const res = await fetchService.post<Response<EbsItem>>(url, {})
  return res.success
}

export type { EbsItem, Catogory }
