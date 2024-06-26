//数据模板接口
import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

type TData = {
  err?: boolean | string
  msg?: string
  code?: number
  success?: boolean
  data?: any
}

type TObjParameterList = {
  resourceId: string
  category?: string
}

type TSnapshot = {
  snapshotName: string
  commitId: string
  streamId: string
  userId?: string
  colorData?: string
  modelData?: string
}

// 数据模板文件🌳
export async function getTemplateList(params: { branchId: string }) {
  const url = `/sp/template/getTemplateList.do`
  const res = await fetchService.get<TData>(url, params)
  return res
}
export async function delTemplate(params: { id: string }) {
  const url = `/sp/template/deleteTemplateNode.do?id=${params.id}`
  const res = await fetchService.post<TData>(url, params)
  return res
}
export async function addTemplate(params: {
  name: string
  pid: string
  type: string
  branchId: string
  ranknum: string
  detail: string
}) {
  const url = `/sp/template/addTemplateNode.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}
export async function editTemplate(params: {
  name?: string
  pid?: string
  detail?: string
  ranknum?: string
  id: string
  modifyUser: string
}) {
  const url = `/sp/template/updateTemplateNode.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}
