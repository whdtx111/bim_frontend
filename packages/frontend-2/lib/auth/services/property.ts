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

interface Amount {
  pageLib: Array<UserProperty>
  total: number
}

export type { UserProperty, FilterCondition, Properties }

export async function getUsrPropertyList(params: FilterCondition) {
  const url = `/sp/library/filterLib.do`
  const res = await fetchService.post<Response<Amount>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return {
      total: 0,
      pageLib: []
    }
  }
}

export async function getAllUsrPropertyList(params: FilterCondition) {
  const url = `/sp/library/getAllLibraryFilter.do`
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

export async function bindPropertiesWithId(libId: string, tag: string) {
  const url = `/sp/library/linkTag1V1.do?libId=${libId}&tag=${tag}`
  const res = await fetchService.post<Response<boolean>>(url, {})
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

export async function updateProperties(params: Properties) {
  try {
    const url = `/sp/library/updateLibraryTag.do`
    const res = await fetchService.post<Response<boolean>>(url, params)
    return res.success ? true : false
  } catch (err) {
    return false
  }
}
export async function deletePropertiesById(id: string) {
  try {
    const url = `/sp/library/deleteLibraryTag.do?id=${id}`
    const res = await fetchService.post<Response<boolean>>(url, {})
    return res.success ? true : false
  } catch (err) {
    return false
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

export async function addProperties(data: Array<any>) {
  const url = `/sp/library/addLibrarys.do`
  const res = await fetchService.post<Response<Properties>>(url, data)
  return res.success
}

export async function deleteProperties(ids: Array<string>) {
  const url = `/sp/library/deleteLibrariesByIds.do`
  const res = await fetchService.bodyPost<Response<boolean>>(url, { ids })
  return res.success
}

export async function editProperties(libIds: Array<string>, key: string, value: any) {
  const url = `/sp/library/updateLibActivity.do`
  const res = await fetchService.post<Response<boolean>>(url, { libIds, key, value })
  return res.success
}

export async function exportFileByParams(params) {
  const url = `/sp/library/exportLibrary.do`
  const res = await fetchService.download<Response<Amount>>(url, params)
}
