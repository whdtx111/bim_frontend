import { FetchService } from '~~/lib/server/fetch/service'

const fetchService = new FetchService()

interface Template {
  id?: string
  streamId?: string
  branchId?: string
  pid?: string
  type: string
  detail?: string
  name: string
  wbsGroup?: string
  modifyUser: string
}

interface Response<T> {
  code: Number
  data: T
  msg: string
  success: boolean
}

const addTemplate = async (param: Template) => {
  const res = await fetchService.post<any>('/sp/newTemplate/addTemplate.do', {
    ...param,
    source: 'back'
  })
  return res
}

interface BomFile {
  name: string
  id: string
  type: string
  url: string
}

interface FilterParams {
  pid?: string
  fileId?: string
  streamId?: string
  name?: string
  type?: string
  source?: string
  version?: string
  detail?: string
  modifyUser?: string
  auth?: string
}

const getBomUploadedFiles = async () => {
  const res = await fetchService.get<BomFile[]>(
    '/sp/newTemplate/getLatestTemplateFile.do'
  )
  return res.data
}

const deleteBomFileById = async (id: string) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/deleteBomFile.do?id=${id}`,
    {}
  )
  return res.success
}

const getTemplateList = async (params: FilterParams) => {
  const res = await fetchService.get<Response<Template[]>>(
    '/sp/newTemplate/filterTemplateList.do',
    params
  )
  return res.data
}

const getDefultTemplates = async () => {
  const res = await fetchService.get<Response<Template[]>>(
    '/sp/newTemplate/getTemplateListDefault.do'
  )
  return res.data
}

const deleteTemplateById = async (id: string) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/deleteTemplate.do?id=${id}`,
    {}
  )
  return res.success
}
const deleteTemplateGroupById = async (id: string) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/deleteStream.do?id=${id}`,
    {}
  )
  return res.success
}

const updateTemplateById = async (param: Template) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/updateTemplate.do`,
    {
      ...param
    }
  )
  return res.success
}

interface TemplateGroup {
  streamIds: Array<string>
  id?: string
}

const getAllGroups = async () => {
  const res = await fetchService.get<Response<TemplateGroup[]>>(
    `/sp/newTemplate/getTemplateWithStreamByStreamId.do`
  )
  return res.data
}

const addTemplateGroup = async (ids: string[]) => {
  const res = await fetchService.post<Response<string>>(
    `/sp/newTemplate/addStream.do`,
    {
      streamIds: ids
    }
  )
  return res.data
}

const updateTemplateGroup = async (param: TemplateGroup) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/updateStream.do`,
    {
      ...param
    }
  )
  return res.success
}

const deleteTemplateGroup = async (id: string) => {
  const res = await fetchService.post<Response<boolean>>(
    `/sp/newTemplate/deleteStream.do?id=${id}`,
    {}
  )
  return res.success
}

export {
  addTemplate,
  getBomUploadedFiles,
  deleteBomFileById,
  getTemplateList,
  deleteTemplateById,
  updateTemplateById,
  getAllGroups,
  addTemplateGroup,
  updateTemplateGroup,
  deleteTemplateGroup,
  getDefultTemplates,
  deleteTemplateGroupById
}
export type { Template, BomFile }
