import { isString } from 'lodash-es'
import {
  InvalidLoginParametersError,
  AuthFailedError,
  InvalidRegisterParametersError
} from '~~/lib/auth/errors/errors'
import { speckleWebAppId } from '~~/lib/auth/helpers/strategies'
import { ensureAbsoluteApiOrigin } from '~~/lib/core/utils/apiOrigin'

import { FetchService } from '~~/lib/server/fetch/service'
import { useUserStore } from '~/store/user'
const fetchService = new FetchService()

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
  if (!email || !password) {
    throw new InvalidLoginParametersError('请输入合法的电话与密码!')
  }

  const body = await fetchService.get<{
    msg?: string
    code?: number
    data?: string
  }>('/sp/user/login', {
    account: email.toLowerCase(),
    password,
    challenge
  })
  if (body.code !== 200) {
    throw new Error(body.msg)
  }
  if (body.data) {
    const { token, refreshToken, authRole, user } = JSON.parse(body.data) as {
      token: string
      refreshToken: string
      authRole: any
      user: any
    }
    const userStore = useUserStore()
    userStore.handleSetToken(token)
    userStore.handleSetRefreshToken(refreshToken)
    userStore.handleSetUserInfo(user)
    userStore.handleSetUserPermissionsAll(authRole)
    return { tokenString: token, user }
  } else {
    return { tokenString: '', user: {} }
  }
}

export async function getAccessCode(params: LoginParams) {
  const { apiOrigin, email, password, challenge } = params

  if (!email || !password) {
    throw new InvalidLoginParametersError('请输入合法的电话与密码!')
  }

  const loginUrl = new URL(
    `/auth/local/login?challenge=${challenge}`,
    ensureAbsoluteApiOrigin(apiOrigin)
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

  const registerUrl = new URL(
    `/auth/local/register`,
    ensureAbsoluteApiOrigin(apiOrigin)
  )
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
    public: { SMARTLINK_API_JAVA }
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
  const body = await fetchService.get<{
    msg?: string
    code?: number
    data?: string
  }>('/sp/user/register', {
    email: user.email.toLowerCase(),
    name: user.name,
    password: user.password,
    challenge,
    phone: user.phone ? user.phone : '',
    company: user.company ? user.company : ''
  })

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
