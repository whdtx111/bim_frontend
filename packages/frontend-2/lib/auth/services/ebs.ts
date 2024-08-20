import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

interface EbsItem {
  ebsName: string
  ebsCode: string
  type: string
  auth: string
  ebsStatus: number | string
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
  const url = `/sp/backend/filterEbs.do`
  const res = await fetchService.get<Response<Array<EbsItem>>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getEbsDetail(id: string) {
  const url = `/sp/backend/getEbsById.do?id=${id}`
  const res = await fetchService.get<Response<EbsItem>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}

export async function getCatorogyList() {
  const url = `/sp/backend/getAllEbs.do`
  const res = await fetchService.get<Response<Array<Catogory>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getEbsRules(id: string) {
  const url = `/sp/backend/getAllEbsParametersByEbsId.do?ebsId=${id}`
  const res = await fetchService.get<Response<Array<any>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function addEbs(params: EbsItem) {
  const url = '/sp/backend/addEbs.do'
  const res = await fetchService.post<Response<number>>(url, params)
  return res.data
}

export async function addEbsRuleItem(params: any) {
  const url = '/sp/backend/addEbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function updateEbsRuleItem(params: any) {
  const url = '/sp/backend/updateEbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function updateEbs(params: EbsItem) {
  const url = '/sp/backend/updateEbs.do'
  const res = await fetchService.post<Response<EbsItem>>(url, params)
  return res.success
}
export async function deleteEbsById(id: string) {
  const url = `/sp/backend/deleteEbs.do?id=${id}`
  const res = await fetchService.post<Response<EbsItem>>(url, {})
  return res.success
}

export async function deleteEbsRuleById(ids: Array<string>) {
  const url = `/sp/backend/deleteEbsParameters.do`
  const res = await fetchService.post<Response<EbsItem>>(url, { ids: ids })
  return res.success
}

export async function publishByEbsId(id: string) {
  const url = `/sp/backend/updateEbsStatus.do?ebsId=${id}`
  const res = await fetchService.post<Response<boolean>>(url, {})
  return res.success
}

export async function relateCatogory(params: any) {}

export type { EbsItem, Catogory }
