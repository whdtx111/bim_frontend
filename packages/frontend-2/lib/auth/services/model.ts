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
  snapshotList: any[]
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

// 新增着色快照
export async function setSnapshot(params: TSnapshot) {
  const url = `/sp/snapshot/save`
  const res = await fetchService.post(url, params)
  return res
}

// 查询着色快照
export async function getSnapshot(params: { commitId: string }) {
  const url = `/sp/snapshot/detail`
  const res = await fetchService.get<TData>(url, params)
  if (res) {
    return res.data
  }
  return []
}

// 删除着色快照
export async function removeSnapshot(params: { snapshotUid: string }) {
  const url = `/sp/snapshot/remove`
  const res = await fetchService.get<TData>(url, params)
  return res
}

// 删除着色快照
export async function getCategoryTreeList(params: { resourceId: string }) {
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