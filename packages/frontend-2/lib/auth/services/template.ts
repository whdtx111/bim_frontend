//数据模板接口
import { FetchService } from '~~/lib/server/fetch/service'
import { RouteParamValue } from 'vue-router'
const fetchService = new FetchService()

type TData = {
  err?: boolean | string
  msg?: string
  code?: number
  success?: boolean
  data?: any
}

// 数据模板文件🌳
export async function getTemplateList(params: {
  branchId: string | RouteParamValue[]
  streamId: string | RouteParamValue[]
}) {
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

//WBS属性字典 模板第三方绑定
export async function addLibrarysByWbs(params: {
  library: {
    name: string
    units: string
    version: string
    category: string
    parameterType: string
    dataType: string
    parameters: string
    detail: string
    modifyUser: string
    bimType: string
  }
  wbsCode: string
  tempId: string
}) {
  const url = `/sp/library/addLibrarysByWbs.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}
export async function updateLibrary(params: {
  id: string
  name: string
  units: string
  version: string
  category: string
  parameterType: string
  dataType: string
  parameters: string
  detail: string
  modifyUser: string
  bimType: string
}) {
  const url = `/sp/library/updateLibrary.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}
export async function getLibrarysByWbs(params: { wbsCode: string; tempId: string }) {
  const url = `/sp/library/getLibrarysByWbs.do`
  const res = await fetchService.get<TData>(url, params)
  return res
}

export async function deleteLibrary(params: { libId: string }) {
  const url = `/sp/library/deleteLibrarysByWbs.do?libId=${params.libId}`
  const res = await fetchService.post<TData>(url, params)
  return res
}

//获取构件属性
export async function elementsData(params: {
  streamId: string
  elementIds: Array<string>
  attributes: Array<string>
}) {
  const url = `/bff/psql/elements`
  const res = await fetchService.post<TData>(url, params)
  return res
}
//获取构件树
export async function componentTree(params: { streamId: string }) {
  const url = `/bff/psql/componentTree`
  const res = await fetchService.get<TData>(url, params)
  return res
}

//获取组件树
export async function assemblyTree(params: { streamId: string }) {
  const url = `/bff/psql/assembly/tree`
  const res = await fetchService.get<TData>(url, params)
  return res
}

//根据构件id获取构件属性
export async function parameterById(params: { id: string; streamId: string }) {
  const url = `/bff/psql/parameterById`
  const res = await fetchService.get<TData>(url, params)
  return res
}
