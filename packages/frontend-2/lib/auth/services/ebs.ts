import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

interface EbsItem {
  ebsName: string
  ebsCode: string
  type: string
  auth: string
  ebsStatus?: number | string
  source?: string
  modifyUser?: string
  detail?: string
  id?: string
}

interface WbsItem {
  wbsName: string
  wbsCode: string
  type: string
  auth: string
  wbsStatus?: number | string
  source?: string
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

interface Category {
  nameCh: string
  id: string
}

interface List<T> {
  total: number
  pageEbs?: T
  pageWbs?: T
}

export async function getEbsList(params: FilterCondition) {
  const url = `/sp/backend/filterEbs.do`
  const res = await fetchService.get<Response<List<Array<EbsItem>>>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {
      pageEbs: [],
      total: 0
    }
  }
}

export async function getWbsList(params: FilterCondition) {
  const url = `/sp/backend/filterWbs.do`
  const res = await fetchService.get<Response<List<Array<WbsItem>>>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {
      pageWbs: [],
      total: 0
    }
  }
}

export async function getAllEbsList() {
  const url = `/sp/backend/getAllEbs.do`
  const res = await fetchService.get<Response<Array<EbsItem>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}
export async function getAllWbsList() {
  const url = `/sp/backend/getAllWbs.do`
  const res = await fetchService.get<Response<Array<WbsItem>>>(url)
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

export async function getWbsDetail(id: string) {
  const url = `/sp/backend/getWbsById.do?id=${id}`
  const res = await fetchService.get<Response<WbsItem>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}

export async function getCatorogyList() {
  const url = `/sp/library/getRevitRefsByGroup.do?group=revit`
  const res = await fetchService.get<Response<Array<Category>>>(url)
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
export async function getWbsRules(id: string) {
  const url = `/sp/backend/getAllWbsParametersByWbsId.do?wbsId=${id}`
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
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function addWbs(params: WbsItem) {
  const url = '/sp/backend/addWbs.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function addEbsRuleItem(params: any) {
  const url = '/sp/backend/addEbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}
export async function addWbsRuleItem(params: any) {
  const url = '/sp/backend/addWbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function updateEbsRuleItem(params: any) {
  const url = '/sp/backend/updateEbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}
export async function updateWbsRuleItem(params: any) {
  const url = '/sp/backend/updateWbsParameters.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}

export async function updateEbs(params: EbsItem) {
  const url = '/sp/backend/updateEbs.do'
  const res = await fetchService.post<Response<EbsItem>>(url, params)
  return res.success
}
export async function updateWbs(params: WbsItem) {
  const url = '/sp/backend/updateWbs.do'
  const res = await fetchService.post<Response<WbsItem>>(url, params)
  return res.success
}
export async function deleteEbsById(id: string) {
  const url = `/sp/backend/deleteEbs.do?id=${id}`
  const res = await fetchService.post<Response<EbsItem>>(url, {})
  return res.success
}
export async function deleteWbsById(id: string) {
  const url = `/sp/backend/deleteWbs.do?id=${id}`
  const res = await fetchService.post<Response<WbsItem>>(url, {})
  return res.success
}

export async function deleteEbsRuleById(ids: Array<string>) {
  const url = `/sp/backend/deleteEbsParameters.do`
  const res = await fetchService.post<Response<EbsItem>>(url, { ids: ids })
  return res.success
}
export async function deleteWbsRuleById(ids: Array<string>) {
  const url = `/sp/backend/deleteWbsParameters.do`
  const res = await fetchService.post<Response<WbsItem>>(url, { ids: ids })
  return res.success
}

export async function publishByEbsId(id: string) {
  const url = `/sp/backend/updateEbsStatus.do?ebsId=${id}`
  const res = await fetchService.post<Response<boolean>>(url, {})
  return res.success
}
export async function publishByWbsId(id: string) {
  const url = `/sp/backend/updateWbsStatus.do?wbsId=${id}`
  const res = await fetchService.post<Response<boolean>>(url, {})
  return res.success
}

interface relateParams {
  id: string
  categories: Array<string>
}

interface rule {
  pid: string
  ebsId: string
  ebsCode: string
  ebsName: string
  ebsLv: number | string
  detail: string
  ebsStatus: 0 | 1
  children?: Array<rule>
  id?: string
  category?: Array<string>
}

export async function relateEbsCategory(params: relateParams) {
  const url = '/sp/backend/linkEbsParametersCategory.do'
  const res = await fetchService.post<Response<boolean>>(url, params)
  return res.success
}

export async function relateWbsCategory(params: relateParams) {
  const url = '/sp/backend/linkWbsParametersCategory.do'
  const res = await fetchService.post<Response<boolean>>(url, params)
  return res.success
}

export async function unRelateEbsCategory(params: relateParams) {
  const url = '/sp/backend/unlinkEbsParametersCategory.do'
  const res = await fetchService.post<Response<boolean>>(url, params)
  return res.success
}
export async function unRelateWbsCategory(params: relateParams) {
  const url = '/sp/backend/unlinkWbsParametersCategory.do'
  const res = await fetchService.post<Response<boolean>>(url, params)
  return res.success
}

export async function copyFromEbs(id: string) {
  const url = `/sp/backend/addWbsParametersByEbs.do?ebsId=${id}`
  const res = await fetchService.post<Response<boolean>>(url, {})
  return res.success
}

export async function getEbsRuleCategoryByRuleId(id: string) {
  const url = `/sp/backend/getEbsParametersById.do?id=${id}`
  const res = await fetchService.get<Response<rule>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}
export async function getWbsRuleCategoryByRuleId(id: string) {
  const url = `/sp/backend/getWbsParametersById.do?id=${id}`
  const res = await fetchService.get<Response<rule>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}

export async function copyInnerWbs(id: string) {
  const url = `/sp/backend/addWbsCopy.do?wbsId=${id}`
  const res = await fetchService.post<Response<string>>(url, {})
  return res.data
}

export async function copyInnnerEbs(id: string) {
  const url = `/sp/backend/addEbsCopy.do?ebsId=${id}`
  const res = await fetchService.post<Response<string>>(url, {})
  return res.data
}

export async function sortWbs(id: string) {
  const url = `/sp/backend/reorderWbsAsc.do?wbsId=${id}`
  const res = await fetchService.post<Response<Array<rule>>>(url, {})
  return res.data
}
export async function sortEbs(id: string) {
  const url = `/sp/backend/reorderEbsAsc.do?ebsId=${id}`
  const res = await fetchService.post<Response<Array<rule>>>(url, {})
  return res.data
}

export async function addEbsRuleItems(params: Array<any>) {
  const url = '/sp/backend/addEbsParametersList.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.data
}
export async function addWbsRuleItems(params: Array<any>) {
  const url = '/sp/backend/addWbsParametersList.do'
  const res = await fetchService.post<Response<string>>(url, params)
  return res.success
}

export type { EbsItem, Category, WbsItem }
