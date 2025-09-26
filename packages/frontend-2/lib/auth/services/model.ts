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
  streamId?: string
}
type IFCTObjParameterList = {
  commitId: string
  expressId?: string
  streamId?: string
}

type TSnapshot = {
  snapshotName: string
  commitId: string
  streamId: string
  userId?: string
  colorData?: string
  modelData?: string
  file?: string
  remark?: string
}
export async function getObjParameterList(params: TObjParameterList) {
  const url = `/sp/objects/objParameterList`
  const res = await fetchService.get<TData>(url, params)
  if (res.data) {
    const data = res.data as { headerVOList: any; parameterData: any }
    return data
  } else {
    return { headerVOList: [], parameterData: [] }
  }
}

export async function getObjParameterListWithBff(params: TObjParameterList) {
  const url = `/bff/psql/objParameterList`
  const res = await fetchService.get<TData>(url, params)
  if (res.data) {
    const data = res.data as { headerVOList: any; parameterData: any }
    return data
  } else {
    return { headerVOList: [], parameterData: [] }
  }
}

export async function getIFCObjParameterListWithBff(params: IFCTObjParameterList) {
  const url = `/bff/psql/ifcParameterList`
  const res = await fetchService.get<TData>(url, params)
  if (res.data) {
    const data = res.data as { headerVOList: any; parameterData: any }
    return data
  } else {
    return { headerVOList: [], parameterData: [] }
  }
}

// 获取一个 dwg One 文件
export async function oneDwg(params: { id: string }) {
  const url = `/sp/dwg/getById.do`
  const res = await fetchService.get<TData>(url, params)
  return res
}
// 获取一个 dwg One 文件
export async function oneDwgByMap(params: { mapId: string; projectId: string }) {
  const url = `/sp/dwg/getByMapId.do`
  const res = await fetchService.get<TData>(url, params)
  return res
}

// 拉取dwg文件列表
export async function dwgList(params: { projectId: string }) {
  const url = `/sp/dwg/getAllDwg.do`
  const res = await fetchService.get<TData>(url, params)

  return res
}

// 删除dwg文件
export async function deleteDwg(params: { mapId: string; projectId: string }) {
  const url = `/sp/dwg/deleteDwgFile.do?mapId=${params.mapId}&projectId=${params.projectId}`
  const res = await fetchService.post<TData>(url, params)
  return res
}

// 新增Dwg文件
export async function addDwg(params: {
  name: string
  mapId: string
  projectId: string
  detail: object
  modifyUser: string
}) {
  const url = `/sp/dwg/addDwgFile.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}

//修改dwg文件
export async function editDwg(params: {
  name?: string
  mapId: string
  projectId: string
  detail: object
  modifyUser?: string
}) {
  const url = `/sp/dwg/updateDwgFile.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}

// 新增着色快照
export async function setSnapshot(params: TSnapshot) {
  const url = `/sp/objsnapshot/save`
  const res = await fetchService.post<TData>(url, params)
  return res
}

// 查询着色快照
export async function getSnapshot(params: { commitId: string }) {
  const url = `/sp/objsnapshot/detail`
  const res = await fetchService.get<TData>(url, params)
  if (res) {
    return res.data
  }
  return []
}

// 删除着色快照
export async function removeSnapshot(params: { ids: string }) {
  const url = `/sp/objsnapshot/remove?ids=${params.ids}`
  const res = await fetchService.post<TData>(url, params)
  return res
}

// 获取结构树数据
export async function getCategoryTreeList(params: {
  resourceId: string
  streamId: string
}) {
  const url = `/sp/bim/bimCategoryTreeList-new3`
  const res = await fetchService.get<TData>(url, params)
  return res
}

// 查询用户信息
export async function userByPhoneNameEmail(params: { str: string }) {
  const url = `/sp/user/userByPhoneNameEmail`
  const res = await fetchService.get<TData>(url, params)
  return res
}

// 对象类型下拉框查询
export async function getObjectParametersName(params: { resourceId: string }) {
  const url = `/sp/objects/getObjectParametersName`
  const res = await fetchService.get<TData>(url, params)
  if (res) {
    return res.data
  }
  return []
}

// 对象类型下拉框 选择查询
export async function selectObjectParametersAllByStr(params: {
  resourceId: string
  str: string
}) {
  const url = `/sp/objects/selectObjectParametersAllByStr`
  const res = await fetchService.get<TData>(url, params)
  if (res) {
    return res.data
  }
  return []
}

export async function imageBase64(params: { url: string }) {
  const url = `/bff/external/imageBase64`
  const res = await fetchService.post<TData>(url, params)
  return res
}

// 对象类型下拉框查询
export async function getFileId(params: { streamId: string; fileName: string }) {
  const url = `/sp/modelMain/getStreamFileByStreamId.do`
  const res = await fetchService.get<TData>(url, params)
  if (res) {
    return res.data
  }
  return []
}
