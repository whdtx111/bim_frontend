import { Stringified } from 'type-fest'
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

interface UserProperty {
  category: string
  id?: string
  name?: string
  parameterType: string
  parameters: string
  revitParameters: string
  revitParametersEn: string
  tag: string
  tagColor: string
  type: string
  units: string
  version: string
  [x: string]: any
}

export type { UserProperty, FilterCondition, Properties }

export async function getAllUsrPropertyList(params: FilterCondition) {
  const url = `sp/library/getAllLibraryFilter.do`
  const res = await fetchService.get<Response<Array<UserProperty>>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function getPropertyDetail(id: string) {
  const url = `/sp/library/getLibraryById.do?id=${id}`
  const res = await fetchService.get<Response<UserProperty>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {}
  }
}

export async function getAllRevitPropertyList() {
  const url = `/sp/backend/getAllEbs.do`
  const res = await fetchService.get<Response<Array<UserProperty>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

interface Properties {
  tag: string
  tagColor: string
  id?: string
}

export async function getAllProperties() {
  const url = `/sp/library/getAllLibraryTag.do`
  const res = await fetchService.get<Response<Array<Properties>>>(url)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function bindPropertiesWithIds(
  ids: Array<string>,
  tag: string,
  tagColor: string
) {
  const url = `/sp/library/linkTag.do`
  const res = await fetchService.post<Response<boolean>>(url, { ids, tag, tagColor })
  return res.data
}

export async function unBindPropertiesWithIds(
  ids: Array<string>,
  tag: string,
  tagColor: string
) {
  const url = `/sp/library/unlinkTag.do`
  const res = await fetchService.post<Response<boolean>>(url, { ids, tag, tagColor })
  return res.data
}

export async function getBindPropertyWithPropertiesName(tag: string) {
  const url = `/sp/library/getLibrarysByTag.do?tag=${tag}`
  const res = await fetchService.get<Response<Array<UserProperty>>>(url)
  return res.data
}

export async function getPropertiesDetailById(id: string) {
  const url = `/sp/library/getLibraryTag.do?id=${id}`
  const res = await fetchService.get<Response<Properties>>(url)
  if (res.success) {
    return res.data
  } else {
    return { tag: '', tagColor: '' }
  }
}

export async function getPropertiesDetailByTag(tag: string) {
  const url = `/sp/library/getLibraryTag.do?tag=${tag}`
  const res = await fetchService.get<Response<Properties>>(url)
  if (res.success) {
    return res.data
  } else {
    return { tag: '', tagColor: '' }
  }
}
