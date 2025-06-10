import md5 from '~~/lib/common/helpers/md5'
import { useUserStore } from '~/store/user'

function urlHasPrefix(url: string) {
  return url.includes('http://') || url.includes('https://')
}

interface Resoponse<T> {
  code: Number
  data: T
  msg: string
  success: boolean
}

function getHeaders() {
  const appId = 'smartlink_id'
  const appSecret = 'smartlink_secret'
  const timestamp = Date.now().toString()
  const nonce = (Math.floor(Math.random() * 900) + 100).toString()
  const userStore = useUserStore()
  const Authorization = `${userStore.token}`
  let sign = `${appId}${appSecret}${timestamp}${nonce}`

  sign = md5(sign)
  return {
    appId,
    timestamp,
    nonce,
    sign,
    Authorization
  }
}

function getUrl(url: string) {
  const config = useRuntimeConfig()
  const baseURL = process.server ? config.public.apiOrigin : ''

  if (!urlHasPrefix(url)) {
    const { SMARTLINK_API_JAVA, SMARTLINK_API_BFF } = config.public

    if (url.startsWith('/bff')) {
      url = SMARTLINK_API_BFF + url
    } else {
      if (!url.startsWith('/ai')) {
        url = SMARTLINK_API_JAVA + url
      }
    }
  }

  return baseURL + url
}

export class FetchService {
  async get<T>(url: string, params?: any): Promise<Resoponse<T>> {
    try {
      url = getUrl(url)
      if (params) {
        const currentParams: Record<string, string> = {
          ...params
        }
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

      // 检查响应状态
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      /*// 检查内容类型
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Expected JSON response but got ${contentType}`)
      }*/

      const data: Resoponse<T> = await response.json()
      return data
    } catch (error) {
      console.error('Fetch error:', error, 'URL:', url)
      // 在开发环境下打印更多信息
      if (process.dev) {
        console.error('Request details:', {
          url,
          params,
          headers: getHeaders()
        })
      }
      throw error
    }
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
  async delete<T>(url: string): Promise<T> {
    url = getUrl(url)
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      }
    })
    const data: T = await response.json()
    return data
  }

  async urlPost<T>(url: string, params: any): Promise<T> {
    url = getUrl(url)
    const currentParams: Record<string, string> = {
      ...params
    }
    // 将参数添加到 URL 查询字符串中
    const queryString = Object.keys(currentParams)
      .map((key) => {
        if (Array.isArray(currentParams[key])) {
          if (currentParams[key].length) {
            return currentParams[key]
              .map((item: any) => {
                return `${encodeURIComponent(key)}=${encodeURIComponent(item)}`
              })
              .join('&')
          } else {
            return `${encodeURIComponent(key)}=[]`
          }
        }
        return `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
      })
      .join('&')
    url = url + '?' + queryString
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...getHeaders()
      },
      body: queryString
    })
    const data: T = await response.json()
    return data
  }

  async bodyPost<T>(url: string, params: any): Promise<T> {
    url = getUrl(url)
    const currentParams: Record<string, string> = {
      ...params
    }
    // 将参数添加到 URL 查询字符串中
    const queryString = Object.keys(currentParams)
      .map((key) => {
        if (Array.isArray(currentParams[key])) {
          if (currentParams[key].length) {
            return currentParams[key]
              .map((item: any) => {
                return `${encodeURIComponent(key)}=${encodeURIComponent(item)}`
              })
              .join('&')
          } else {
            return `${encodeURIComponent(key)}=[]`
          }
        }
        return `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
      })
      .join('&')
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: queryString
    })
    const data: T = await response.json()
    return data
  }

  async upload<T>(url: string, body: any): Promise<T> {
    url = getUrl(url)
    const { formData, size } = body
    console.log('body:', body)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...getHeaders()
      },
      body: formData
    })
    // const data: T = await response.json();
    // 通过 content-length 得到总量
    const total = size
    console.log('total:', total)
    const reader = response.body?.getReader()
    // 声明一个变量用来储存读取的量
    let loaded = 0
    // promise 最后的完成需要把所有的数据拼接起来返回
    // 所以定一个变量用来储存数据拼接的值
    let res = ''
    // 这个数据可能是二进制，那就要使用 arrayBuffer
    // 也可能是文本，就要使用文本解码器
    // 比如说我们这里是文本，我们先定一个解码器
    const decoder = new TextDecoder()
    while (1) {
      const { value, done } = await reader.read()
      if (done) {
        break
      }
      // 每一次读取都累加起来
      loaded += value.length
      // 每一次读取都对数据解码并拼接起来
      res += decoder.decode(value)
      // 当然在每一次读取的时候都要像 xhr 一样，把总量和读取量返回
      console.log('loaded:', loaded)
    }
    // return data;
    return response
  }

  async ajaxUpload<T>(url: string, body: any): Promise<string> {
    url = getUrl(url)
    const { formData, size } = body
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.addEventListener('progress', (e: Event) => {
        console.log('progress ev:', e)
      })

      xhr.addEventListener('load', () => {
        const json = JSON.parse(xhr.responseText)
        resolve(json)
      })

      xhr.open('POST', url)
      xhr.setRequestHeader('Authorization', getHeaders().Authorization) // 设置请求头传token
      xhr.send(formData)
    })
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

/**
 * 替换数据中的 URL 域名为当前域名
 * @param data 需要处理的 JSON 数据
 */
export function replaceMinioUrls(data: unknown): void {
  if (!data) return

  // 处理数组
  if (Array.isArray(data)) {
    data.forEach((item) => replaceMinioUrls(item))
    return
  }

  // 处理对象
  if (typeof data === 'object' && data !== null) {
    Object.keys(data).forEach((key) => {
      const value = (data as Record<string, unknown>)[key]

      // 处理字符串
      if (typeof value === 'string') {
        // 匹配 http:// 或 https:// 开头的 URL
        const urlRegex = /^(https?:\/\/)([^\/]+)(.*)$/
        const match = value.match(urlRegex)

        if (match) {
          const currentHost = process.client ? window.location.origin : ''
          // 保留协议和路径，只替换域名部分
          ;(data as Record<string, unknown>)[key] = value.replace(
            urlRegex,
            `${currentHost}$3`
          )
        }
      }
      // 递归处理对象和数组
      else if (value && typeof value === 'object') {
        replaceMinioUrls(value)
      }
    })
  }
}
