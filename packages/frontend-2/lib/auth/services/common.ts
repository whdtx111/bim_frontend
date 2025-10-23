import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()

import type { Response } from './type'

export async function getInfoWithBranchId(params: any) {
  const url = `/bff/psql/storage/getItem`
  const res = await fetchService.get<Response<any>>(url, params)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}

export async function storageInfoWithBranchId(data: any) {
  const url = `/bff/psql/storage/setItem`
  const res = await fetchService.post<Response<any>>(url, data)
  if (res.data) {
    const data = res.data
    return data
  } else {
    return null
  }
}
