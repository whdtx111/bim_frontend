interface Response<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

export type { Response }
