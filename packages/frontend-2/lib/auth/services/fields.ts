import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

import type {
  CustomField,
  dataType,
  FieldType
} from '~/components/platformMgt/resourcePreset/type'

export async function getAllCustomFields() {
  const url = `/sp/fieldResource/getAll.do`
  const res = await fetchService.get<Array<CustomField>>(url)
  if (res.data && res.data.length > 0) {
    const data = res.data
    return data
  } else {
    return []
  }
}

export async function addCustomField(params: CustomField) {
  const url = '/sp/fieldResource/addFieldResource.do'
  const res = await fetchService.post<string>(url, params)
  return res
}

export async function updateCustomField(params: CustomField) {
  const url = '/sp/fieldResource/updateFieldResource.do'
  const res = await fetchService.post<string>(url, params)
  return res
}

export async function deleteCustomField(params: CustomField) {
  const { id } = params
  const url = `/sp/fieldResource/deleteFieldResource.do?id=${id}`
  const res = await fetchService.post<string>(url, {})
  return res
}

export async function getCustomFieldById(id: string) {
  const url = `/sp/fieldResource/getById.do?id=${id}`
  const res = await fetchService.get<CustomField>(url)
  if (res) {
    const data = res
    return data
  } else {
    return {} as CustomField
  }
}

export async function getCustomFieldByTag(tag: FieldType) {
  const url = `/sp/fieldResource/getByTag.do?tag=${tag}`
  const res = await fetchService.get<Array<CustomField>>(url)
  if (res) {
    const data = res.data
    return data
  } else {
    return []
  }
}
