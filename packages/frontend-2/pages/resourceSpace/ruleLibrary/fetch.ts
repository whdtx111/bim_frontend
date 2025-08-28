import { FetchService } from '~~/lib/server/fetch/service'

const fetchService = new FetchService()

interface Response<T> {
  code: Number
  data: T
  msg: string
  success: boolean
}

interface Branch {
  branchId: string
  branchName: string
  componentNames: Array<string>
}

interface StreamConfig {
  streamId: string
  branches: Array<Branch>
}

interface DeleteDetectionElementParam {
  streamId: string
  branchId: string
  componentName: string
  typeName: string
}

type CheckTarget =
  | '水平方向位置（X）'
  | '水平方向位置（Y）'
  | '垂直方向位置（Z）'
  | '总长度'
  | '锚固长度'
  | '宽度'
  | '高度'
  | '长度'
  | '对角线差'
  | ''

interface CheckItem {
  checkTarget: string
  standardValue: string
  allowedDeviation: {
    max: string
    min: string
  }
}

interface Part {
  id: string
  typeName: string
  elementId: string
  checkItems: Array<CheckItem>
  editable?: boolean
}

interface ComponentConfig {
  name: string
  elementId: string
  parts: Array<Part>
}

interface MetaComponent {
  streamId: string
  branchId: string
  name: string
}

const getStreamConfigByStreamId = async (streamId: string) => {
  const res = await fetchService.get<StreamConfig>(
    `/bff/psql/hiddenCheck/streamBranches?streamId=${streamId}`
  )
  return res.data
}

const getComponentConfigByComponentName = async (params: MetaComponent) => {
  const res = await fetchService.get<ComponentConfig>(
    `/bff/psql/hiddenCheck/component`,
    params
  )
  return res.data
}

const addNewCheckItem = async (
  data: MetaComponent & {
    checkItem: CheckItem
    partTypeName: string
  }
) => {
  const res = await fetchService.post<Response<string>>(
    `/bff/psql/hiddenCheck/checkItem/add`,
    data
  )
  return res.data
}

const updateCheckItemByIndex = async (
  data: MetaComponent & {
    checkItem: CheckItem
    partTypeName: string
    checkItemIndex: number
  }
) => {
  const res = await fetchService.post<Response<boolean>>(
    `/bff/psql/hiddenCheck/checkItem/update`,
    data
  )
  return res.data
}

const deleteCheckItemByIndex = async (
  data: MetaComponent & {
    partTypeName: string
    checkItemIndex: number
  }
) => {
  const res = await fetchService.post<Response<boolean>>(
    `/bff/psql/hiddenCheck/checkItem/delete`,
    data
  )
  return res.data
}

const deleteDetectionElement = async (data: DeleteDetectionElementParam) => {
  const res = await fetchService.post<Response<boolean>>(
    `/bff/psql/hiddenCheck/part/delete`,
    data
  )
  return res.data
}

const newElement = async (data) => {
  const res = await fetchService.post<Response<string>>(
    `/bff/psql/hiddenCheck/part/add`,
    data
  )
  return res.data
}

const updateElement = async (data) => {
  const res = await fetchService.post<Response<boolean>>(
    `/bff/psql/hiddenCheck/part/update`,
    data
  )
  return res.data
}

export {
  getStreamConfigByStreamId,
  getComponentConfigByComponentName,
  addNewCheckItem,
  updateCheckItemByIndex,
  deleteCheckItemByIndex,
  newElement,
  updateElement,
  deleteDetectionElement
}

export type { CheckTarget }
