import axios from 'axios'
import QS from 'qs'
import md5 from '~~/lib/common/helpers/md5'

const {
  public: { SMARTLINK_API_JAVA }
} = useRuntimeConfig()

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

const service = axios.create({
  baseURL: SMARTLINK_API_JAVA,
  timeout: 5 * 1000,
  headers: getHeaders()
})

// request interceptor
service.interceptors.request.use(
  (config) => {
    // do something before request is sent

    // if (store.getters.token) {
    //   // let each request carry token
    //   // ['X-Token'] is a custom headers key
    //   // please modify it according to the actual situation
    //   config.headers['X-Token'] = getToken()
    // }
    return config
  },
  (error) => {
    // do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  /**
   * If you want to get http information such as headers or status
   * Please return  response => response
   */

  /**
   * Determine the request status by custom code
   * Here is just an example
   * You can also judge the status by HTTP Status Code
   */
  (response) => {
    const res = response.data

    // if the custom code is not 20000, it is judged as an error.
    if (res.code !== 200) {
      //   Message({
      //     message: res.msg || 'Error',
      //     type: 'error',
      //     duration: 5 * 1000
      //   })

      return Promise.reject(new Error(res.msg || 'Error'))
    } else {
      return res
    }
  },
  (error) => {
    console.log('err' + error) // for debug
    ElMessage({
      message: error.msg,
      type: 'error',
      duration: 3 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
