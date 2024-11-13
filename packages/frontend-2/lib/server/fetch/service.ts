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
      public: { SMARTLINK_API_JAVA, SMARTLINK_API_BFF, SMARTLINK_API_AI }
    } = useRuntimeConfig()
    if (url.startsWith('/bff')) {
      url = SMARTLINK_API_BFF + url
      // url = 'http://localhost:9000' + url
    } else {
      if (!url.startsWith('/api/ai')) {
        url = SMARTLINK_API_JAVA + url
      }
    }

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
