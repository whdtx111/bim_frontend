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
  code: string
  detail: string
  lv: number
  id?: string
  modifyUser?: string
}

export type { Simatincs, Project }
interface Project {
  name: string
  id: string
}

export async function getAllProjects() {
  const url = `/sp/modelMain/getAllStreams.do`
  const res = await fetchService.get<Response<Array<Project>>>(url)
  return res.data
}

export async function getSimatincsList(data: FilterCondition) {
  const url = `/sp/encoding/getAllEncodingLibrary.do`
  const res = await fetchService.get<Response<Array<Simatincs>>>(url, data)
  if (res.success) {
    return res.data
  } else {
    return []
  }
}

export async function addSimatincs(data: Simatincs) {
  const url = `/sp/encoding/addEncodingLibrary.do`
  const res = await fetchService.post<Response<string>>(url, data)
  return res.success
}

export async function deleteSimtincsByIds(id: string) {
  const url = `/sp/encoding/deleteEncodingLibraryById.do?id=${id}`
  const res = await fetchService.post<Response<string>>(url, {})
  return res.success
}

export async function updateSimatincs(data: Simatincs) {
  const url = `/sp/encoding/updateEncodingLibrary.do`
  const res = await fetchService.post<Response<string>>(url, data)
  return res.success
}
