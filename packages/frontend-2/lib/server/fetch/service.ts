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
  async get<T>(url: string, params?: any, headers?: any): Promise<Resoponse<T>> {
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
        headers: { ...getHeaders(), ...headers }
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

  async post<T>(url: string, body: any, headers?: any): Promise<T> {
    url = getUrl(url)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders(),
        ...headers
      },
      body: JSON.stringify(body)
    })
    const data: T = await response.json()
    return data
  }

  async aiPost<T>(url: string, body: any, headers?: any): Promise<T> {
    url = getUrl(url)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders(),
        ...headers
      },
      body: JSON.stringify(body)
    })
    const data = await response
    return data
  }

  async delete<T>(url: string, dataBody?: any): Promise<T> {
    url = getUrl(url)
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: dataBody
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

  async download<T>(url: string, params: any) {
    try {
      url = getUrl(url)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const urlParams = new URLSearchParams(params)
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      const fullUrl = `${url}?${urlParams}`
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          ...getHeaders()
        }
      })

      if (!response.ok) {
        const result = await response.json()
        if (result?.message) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          ElMessage.error(result.message)
        }
        throw new Error('下载失败')
      }
      // 获取文件名
      const disposition = response.headers.get('Content-Disposition')
      let filename = 'downloadedFile' // 默认文件名
      if (disposition && disposition.indexOf('attachment') !== -1) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition)
        if (matches !== null && matches[1]) {
          filename = decodeURI(matches[1].replace(/['"]/g, '')) // 去掉引号
        }
      }

      const blob = await response.blob()
      const link = document.createElement('a')
      link.href = window.URL.createObjectURL(blob)
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return response
    } catch (e) {
      console.error(e)
    }
  }

  async upload<T>(url: string, formData: any) {
    url = getUrl(url)
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...getHeaders()
        },
        body: formData
      })
      if (!response.ok) {
        ElMessage.error('上传失败')
        throw new Error('上传失败')
      } else {
        ElMessage.success('文件上传成功')
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await response.json() // 获取后端返回的 JSON
    } catch (error) {
      console.error('上传出错:', error)
    }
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
