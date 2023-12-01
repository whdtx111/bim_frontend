import { isString } from 'lodash-es'
import {
  InvalidLoginParametersError,
  AuthFailedError,
  InvalidRegisterParametersError
} from '~~/lib/auth/errors/errors'
import { speckleWebAppId } from '~~/lib/auth/helpers/strategies'

// TODO: Should these differ from the old frontend values?
const appId = speckleWebAppId
const appSecret = speckleWebAppId

type LoginParams = {
  apiOrigin: string
  email: string
  password: string
  challenge: string
}

type TokenParams = {
  accessCode: string
  apiOrigin: string
  challenge: string
}

type RegisterParams = {
  apiOrigin: string
  challenge: string
  inviteToken?: string
  newsletter?: boolean
  user: {
    email: string
    password: string
    name: string
    phone?: string
    company?: string
  }
}

async function resolveAccessCode(res: Response): Promise<string> {
  if (!res.redirected) {
    // for some reason the error response structure differs between /login and /register...
    const body = (await res.json()) as { err?: boolean | string; message?: string }
    if (body.err) {
      const errMsg = isString(body.err)
        ? body.err
        : body.message || '解析访问代码时发生问题'
      throw new AuthFailedError(errMsg)
    }

    throw new AuthFailedError('身份验证请求意外没有重定向')
  }

  const redirectUrl = res.url
  const accessCode = new URL(redirectUrl).searchParams.get('access_code')
  if (!accessCode) {
    throw new AuthFailedError('无法从验证响应中解析access_code')
  }

  return accessCode
}

export async function getTokenFromPhone(params: LoginParams) {
  const { email, password, challenge } = params
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()

  if (!email || !password) {
    throw new InvalidLoginParametersError('请输入合法的电话与密码!')
  }

  const currentParams: Record<string, string> = {
    account: email,
    password,
    challenge
  }

  // 将参数添加到 URL 查询字符串中
  const queryString = Object.keys(currentParams)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
    )
    .join('&')

  // 构建包含参数的完整 URL
  const url = `${NUXT_PUBLIC_API_WBE}/sp/user/login?${queryString}`

  const res = await fetch(url)
  const body = (await res.json()) as {
    msg?: string
    code?: number
    data?: string
  }
  if (body.code !== 200) {
    throw new Error(body.msg)
  }
  if (body.data) {
    const data = JSON.parse(body.data) as { token: string; refreshToken: string }
    return { tokenString: data.token }
  } else {
    return { tokenString: '' }
  }
}

export async function getAccessCode(params: LoginParams) {
  const { apiOrigin, email, password, challenge } = params

  if (!email || !password) {
    throw new InvalidLoginParametersError('请输入合法的电话与密码!')
  }

  const loginUrl = new URL(
    `/auth/local/login?challenge=${challenge}`,
    apiOrigin
  ).toString()

  const res = await fetch(loginUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    redirect: 'follow',
    body: JSON.stringify({ email, password })
  })

  return { accessCode: await resolveAccessCode(res) }
}

export async function registerAndGetAccessCode(params: RegisterParams) {
  const { apiOrigin, challenge, user, inviteToken, newsletter } = params
  if (!user.email || !user.password || !user.name) {
    throw new InvalidRegisterParametersError(
      "Can't register without a valid email, password and name!"
    )
  }

  const registerUrl = new URL(`/auth/local/register`, apiOrigin)
  registerUrl.searchParams.append('challenge', challenge)
  if (inviteToken) {
    registerUrl.searchParams.append('token', inviteToken)
  }

  if (newsletter) {
    registerUrl.searchParams.append('newsletter', 'true')
  }

  const res = await fetch(registerUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    redirect: 'follow',
    body: JSON.stringify(user)
  })

  return { accessCode: await resolveAccessCode(res) }
}

export async function registerAndGetAccessCodeWithPhone(params: RegisterParams) {
  const { challenge, user } = params
  const {
    public: { NUXT_PUBLIC_API_WBE }
  } = useRuntimeConfig()
  if (!user.email || !user.password || !user.name) {
    throw new InvalidRegisterParametersError('注册需要邮箱,密码以及用户名!')
  }
  /*
  const registerUrl = new URL(`/auth/local/register`, apiOrigin)
  registerUrl.searchParams.append('challenge', challenge)
  if (inviteToken) {
    registerUrl.searchParams.append('token', inviteToken)
  }

  if (newsletter) {
    registerUrl.searchParams.append('newsletter', 'true')
  }

  const res = await fetch(registerUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    redirect: 'follow',
    body: JSON.stringify(user)
  })
  */
  const currentParams: Record<string, string> = {
    email: user.email,
    name: user.name,
    password: user.password,
    challenge,
    phone: user.phone ? user.phone : '',
    company: user.company ? user.company : ''
  }

  // 将参数添加到 URL 查询字符串中
  const queryString = Object.keys(currentParams)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
    )
    .join('&')

  // 构建包含参数的完整 URL
  const url = `${NUXT_PUBLIC_API_WBE}/sp/user/register?${queryString}`
  const res = await fetch(url)
  const body = (await res.json()) as { code: number; msg?: string; data?: string }
  if (body.code !== 200) {
    throw new Error(body.msg)
  }
  const redirectUrl = body.data
  if (!redirectUrl) {
    throw new AuthFailedError('Unable to resolver access_code from auth response')
  }
  const accessCode = new URL(redirectUrl).searchParams.get('access_code')
  if (!accessCode) {
    throw new AuthFailedError('Unable to resolver access_code from auth response')
  }
  return { accessCode }
}

export async function getTokenFromAccessCode(params: TokenParams) {
  const { apiOrigin, accessCode, challenge } = params

  const url = new URL('/auth/token', apiOrigin)
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      accessCode,
      appId,
      appSecret,
      challenge
    })
  })

  // TODO: Do we wanna start using refresh tokens?
  const data = (await response.json()) as { token: string; refreshToken: string }
  if (!data.token) {
    throw new AuthFailedError("Couldn't resolve token through access code.")
  }

  return data.token
}
