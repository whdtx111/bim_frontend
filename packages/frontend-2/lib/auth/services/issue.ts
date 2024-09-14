//issue接口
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

//查列表
export async function getIssueList(params: { streamId: string; commitId: string }) {
  const url = `/sp/objects/task/getTask.do`
  const res = await fetchService.get<TData>(url, params)
  return res
}
//删
export async function delIssue(params: { id: string }) {
  const url = `/sp/objects/task/deleteTaskById.do?id=${params.id}`
  const res = await fetchService.post<TData>(url, params)
  return res
}
//增
export async function addIssue(params: {
  title: string
  type: string
  taskStatus: string
  streamId: string
  commitId: string
  detail: string
  modifyUser: string
  deadLine: string
  targetId: string
  collisionId: string
  others: object
}) {
  const url = `/sp/objects/task/addTask.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}

export async function editIssue(params: {
  id: string
  title: string
  type: string
  taskStatus: string
  streamId: string
  commitId: string
  detail: string
  modifyUser: string
  deadLine: string
  targetId: string
  collisionId: string
  others: object
}) {
  const url = `/sp/objects/task/updateTask.do`
  const res = await fetchService.post<TData>(url, params)
  return res
}
