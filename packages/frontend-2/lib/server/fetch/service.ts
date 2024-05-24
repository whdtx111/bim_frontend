import md5 from '~~/lib/common/helpers/md5'

function urlHasPrefix(url: string) {
  return url.includes('http://') || url.includes('https://')
}

function getHeaders() {
  const appId = 'smartlink_id'
  const appSecret = 'smartlink_secret'
  const timestamp = Date.now().toString()
  const nonce = (Math.floor(Math.random() * 900) + 100).toString()
  let sign = `${appId}${appSecret}${timestamp}${nonce}`
  sign = md5(sign)
  return {
    appId,
    timestamp,
    nonce,
    sign
  }
}

function getUrl(url: string) {
  if (!urlHasPrefix(url)) {
    const {
      public: { NUXT_PUBLIC_API_WBE }
    } = useRuntimeConfig()
    // 线上
    url = NUXT_PUBLIC_API_WBE + url

    // 超
    // url = 'http://10.5.120.150:80' + url
  }
  return url
}

export class FetchService {
  async get<T>(url: string, params?: any): Promise<T> {
    url = getUrl(url)
    if (params) {
      const currentParams: Record<string, string> = {
        ...params
      }
      // 将参数添加到 URL 查询字符串中
      const queryString = Object.keys(currentParams)
        .map(
          (key) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
        )
        .join('&')
      url = url + '?' + queryString
    }
    const response = await fetch(url, {
      headers: getHeaders()
    })

    const data: T = await response.json()
    return data
  }

  async post<T>(url: string, body: any): Promise<T> {
    url = getUrl(url)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify(body)
    })
    const data: T = await response.json()
    return data
  }

  async upload<T>(url: string, body: any): Promise<T> {
    url = getUrl(url);
    console.log('body:', body)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...getHeaders()
      },
      body: body
    })
    const data: T = await response.json();
    return data;
  }

  // async put<T>(url: string, body: any): Promise<T> {
  //   const response = await fetch(url, {
  //     method: 'PUT',
  //     headers: {
  //       'Content-Type': 'application/json'
  //     },
  //     body: JSON.stringify(body)
  //   })
  //   if (!response.ok) {
  //     throw new Error(response.statusText)
  //   }
  //   const data: T = await response.json()
  //   return data
  // }

  // async delete<T>(url: string): Promise<T> {
  //   const response = await fetch(url, {
  //     method: 'DELETE'
  //   })
  //   if (!response.ok) {
  //     throw new Error(response.statusText)
  //   }
  //   const data: T = await response.json()
  //   return data
  // }
}
