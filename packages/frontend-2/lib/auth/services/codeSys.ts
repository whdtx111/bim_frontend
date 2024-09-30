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
  creator?: string
  auth?: string
  detail?: string
  status?: string
  source?: string
  isfinished?: string
  modifyUser?: string
}

interface Code {
  code: string
  id: string
  pid: string
}

interface Amount {
  pageLib: Array<ClassifyCode>
  total: number
}

export type { ClassifyCode }

export async function getClassifyCodeList(params: FilterCondition) {
  const url = `/sp/encoding/filterEncoding.do`
  const res = await fetchService.post<Response<Amount>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {
      total: 0,
      pageLib: []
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
  return res.code
}

export async function getClassifyCodeConfigById(id: string) {
  const url = ``
  const res = await fetchService.get<Response<Array<Code>>>(url)
  return res.code
}

export async function addClassifyCode(data: ClassifyCode) {
  const url = `/sp/encoding/addEncoding.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res.success
}

export async function updateClassifyCode(data: ClassifyCode) {
  const url = `/sp/encoding/updateEncoding.do`
  const res = await fetchService.post<Response<ClassifyCode>>(url, data)
  return res.success
}

export async function deleteClassifyCode(id: string) {
  const url = `/sp/encoding/addEncoding.do?id=${id}`
  const res = await fetchService.bodyPost<Response<boolean>>(url, {})
  return res.success
}

export async function copyClassifyCode(id: string) {
  const url = ``
  const res = await fetchService.post<Response<string>>(url, {})
  return res.success
}
