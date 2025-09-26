import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

interface Response<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

const AIUrl = '/ai/smart_link/query/'

export async function AIQuery(params) {
  const url = `/ai/smart_link/query/elementId`
  const res = await fetchService.get<Response<any>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {}
  }
}

export async function AIMatchDoc(params) {
  const url = `/ai/match/`
  const res = await fetchService.get<Response<any>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {}
  }
}

export async function boardCastToServer(params: { [x: string]: any }) {
  const { branchId, commitId, streamId } = params
  const url = `/ai/smart_link/query/parameters?branchId=${branchId}&commitId=${commitId}&streamId=${streamId}`
  const res = await fetchService.get<Response<any>>(url)
  return res
}

export async function getElementsParameter(data: any) {
  const url = `/sp/exp/instances/getExpInstancesByElements.do`
  const res = await fetchService.bodyPost<Response<Array<any>>>(url, data)
  return res.success ? res.data : []
}

export async function getWbsDetails(data: Array<any>) {
  const url = `/ai/smart_link/wbs/detail/`
  const res = await fetchService.post<Response<Array<any>>>(url, { wbsArr: data })
  return res.success ? res.data : []
}

export async function mapProjectDocByProjectId(projectId: string) {
  const url = `/ai/smart_link/file_model/map?projectId=${projectId}`
  const res = await fetchService.get<Response<any>>(url)
  return res
}

export async function informAIWithFile(data: any) {
  const url = `/ai/upload_ragflow`
  const res = await fetchService.post<Response<any>>(url, data)
  return res
}

export async function getProjectDocStatus(projectId: string) {
  const url = `/ai/get_doc_status`
  const res = await fetchService.post<Response<any>>(url, { project_name: projectId })
  return res
}

export async function informDeleteAIWithFile(data: any) {
  const url = `/ai/del_doc_name`
  const res = await fetchService.delete<Response<any>>(url, JSON.stringify(data))

  return res
}

export async function getDataSetId(projectId: string) {
  const url = `/ai/datasets?name=${projectId}`
  const headers = {
    Authorization: 'Bearer ragflow-IyNDVmOGNhODk1YTExZjBiNDAzMDI0Mm'
  }
  const res = await fetchService.get<Response<any>>(url, null, headers)
  return res
}

export async function getAssistanIdByProjectId(projectId: string) {
  const url = `/ai/chats?chat_name=${projectId}`

  const headers = {
    Authorization: 'Bearer ragflow-IyNDVmOGNhODk1YTExZjBiNDAzMDI0Mm'
  }
  const res = await fetchService.get<Response<any>>(url, null, headers)
  return res
}

export async function createSession(chat_id: string, chat_name: string) {
  const url = `/ai/chats/${chat_id}/sessions`
  const headers = {
    Authorization: 'Bearer ragflow-IyNDVmOGNhODk1YTExZjBiNDAzMDI0Mm'
  }
  const res = await fetchService.post<Response<any>>(url, { name: chat_name }, headers)
  return res
}

export async function conversationChat(
  chat_id: string,
  session_id: string,
  question: string
) {
  const url = `/ai/chats/${chat_id}/completions`
  const headers = {
    Authorization: 'Bearer ragflow-IyNDVmOGNhODk1YTExZjBiNDAzMDI0Mm'
  }
  const res = await fetchService.aiPost<any>(
    url,
    { question, session_id, stream: true },
    headers
  )
  return res
}
