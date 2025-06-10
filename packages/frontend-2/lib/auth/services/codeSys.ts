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

interface ClassifyCode {
  name: string
  id?: string
  version?: string
  auth?: string
  detail?: string
  status?: number | string
  source?: string
  isfinished?: string
  modifyUser?: string
  user?: string
}

interface rule {
  pid: string
  encodingId: string
  name: string
  editMode?: boolean
  code?: string
  encodingStatus?: boolean
  children?: Array<rule>
  id?: string
  modifyUser?: string
  lv: number | string
  category?: Array<any>
  detail: string
  version: string
}

interface Amount {
  page: Array<ClassifyCode>
  total: number
}

export async function getClassifyCodeList(params: FilterCondition) {
  const url = `/sp/encoding/filterEncoding.do`
  const res = await fetchService.get<Response<Amount>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {
      total: 0,
      page: []
    }
  }
}

export async function getAllClassifyCodeList() {
  const url = `/sp/encoding/getAllEncoding.do`
  const res = await fetchService.get<Response<Array<ClassifyCode>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getClassifyCodeDetailById(id: string) {
  const url = `/sp/encoding/getEncodingById.do?id=${id}`
  const res = await fetchService.get<Response<ClassifyCode>>(url)
  return res.data
}

export async function getClassifyCodeConfigById(id: string) {
  const url = `/sp/encoding/getAllEncodingParametersByEncodingId.do?encodingId=${id}`
  const res = await fetchService.get<Response<Array<rule>>>(url)
  return res.data
}

export async function addClassifyCode(data: ClassifyCode) {
  const url = `/sp/encoding/addEncoding.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res
}
export async function addPreClassifyCode(data: ClassifyCode) {
  const url = `/sp/encoding/addStaticEncoding.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res
}

export async function addEncodingParameters(data: rule) {
  const url = `/sp/encoding/addEncodingParameters.do`
  const res = await fetchService.post<Response<string>>(url, data)
  return res
}
export async function addEncodingParametersList(data: Array<rule>) {
  const url = `/sp/encoding/addEncodingParametersList.do`
  const res = await fetchService.post<Response<string>>(url, data)
  return res.data
}

export async function sortCode(id: string) {
  const url = `/sp/encoding/getAllEncodingParametersByLv0.do?id=${id}`
  const res = await fetchService.get<Response<Array<rule>>>(url)
  return res.data
}

export async function updateEncodingParameters(data: rule) {
  const url = `/sp/encoding/updateEncodingParameters.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res
}

export async function deleteEncodingParameters(id: string) {
  const url = `/sp/encoding/deleteEncodingParameters.do?id=${id}`
  const res = await fetchService.post<Response<ClassifyCode>>(url, {})
  return res.success
}

export async function publishEncodingById(id: string) {
  const url = `/sp/encoding/updateEncodingStatus.do?encodingId=${id}`
  const res = await fetchService.post<Response<ClassifyCode>>(url, {})
  return res.success
}

export async function updateClassifyCode(data: ClassifyCode) {
  const url = `/sp/encoding/updateEncoding.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res
}

interface CategoryParam {
  id: string
  categories: Array<string>
}

export async function bindParametersCategory(data: CategoryParam) {
  const url = `/sp/encoding/linkEncodingParametersCategory.do`
  const res = await fetchService.post<Response<boolean>>(url, data)
  return res.success
}
export async function unbindParametersCategory(data: CategoryParam) {
  const url = `/sp/encoding/unlinkEncodingParametersCategory.do`
  const res = await fetchService.post<Response<boolean>>(url, data)
  return res.success
}

export async function deleteClassifyCode(id: string) {
  const url = `/sp/encoding/deleteEncodingById.do?id=${id}`
  const res = await fetchService.bodyPost<Response<boolean>>(url, {})
  return res.success
}

export async function copyClassifyCode(id: string) {
  const url = ``
  const res = await fetchService.post<Response<string>>(url, {})
  return res.success
}

export async function getParameterDetailById(id: string) {
  const url = `/sp/encoding/getEncodingParametersById.do?id=${id}`
  const res = await fetchService.get<Response<rule>>(url)
  return res.data
}

export async function getCodeLevelConfigById(encodingParametersId: string) {
  const url = `/sp/encoding/searchEncodingConfig.do?encodingParametersId=${encodingParametersId}`
  const res = await fetchService.get<Response<any>>(url)
  const configDetail = res.data.length ? res.data[0] : {}
  const { lv, lvCode, config, id } = configDetail
  return { lv, lvCode, config, id }
}

export async function addLevelConfig(params: any) {
  const url = `/sp/encoding/addEncodingConfig.do`
  const res = await fetchService.post<Response<any>>(url, params)
  return res.success
}

export async function updateLevelConfig(params: any) {
  const url = `/sp/encoding/updateEncodingConfig.do`
  const res = await fetchService.post<Response<any>>(url, params)
  return res.success
}

export async function getElementCodeById(id: string) {
  const url = `/sp/encoding/getEncodingElement.do?id=${id}`
  const res = await fetchService.get<Response<any>>(url)
  return res.success ? res.data : null
}

export async function addEncodingElement(params: any) {
  const url = `/sp/encoding/addEncodingElement.do`
  const res = await fetchService.post<Response<string>>(url, params)
  return res.success ? res.data : ''
}

export async function updateElementCode(params: any) {
  const url = `/sp/encoding/updateEncodingElement.do`
  const res = await fetchService.post<Response<string>>(url, params)
  return res.success ? res.data : ''
}
export async function configElementsParameters(data: any) {
  const url = `/sp/encoding/addEncodingElements.do`
  const res = await fetchService.post<Response<boolean>>(url, data)
  return res.success
}

export async function getEncodingElement(params: any) {
  const url = `/sp/encoding/getEncodingElement.do`
  const res = await fetchService.get<Response<any>>(url, params)
  return res.success ? res.data : null
}
export async function getElementsParameters(data: any) {
  const { branchId, elementId, encodingId, streamId } = data
  const url = `/sp/encoding/getParameterByElements.do`
  const res = await fetchService.post<Response<Array<any>>>(url, data)
  return res.success ? res.data : []
}

export async function filterCodeParameter(data: any) {
  const url = `/sp/encoding/getEncodingParametersByCode.do`
  const res = await fetchService.get<Response<rule>>(url, data)
  return res.success ? res.data : {}
}

export type { ClassifyCode, rule }
