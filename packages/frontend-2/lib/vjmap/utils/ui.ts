import { ElMessageBox, ElMessage } from 'element-plus'
import type { Emitter } from 'mitt'
import mitt from 'mitt'
import { Service } from 'vjmap'
export const emitter: Emitter<any> = mitt()

export const showError = (tip: string, e?: any) => {
  ElMessage.error(
    tip + (e ? e.message || e.response || JSON.stringify(e).substring(0, 80) : '')
  )
}

export const getInput = async (
  title: string,
  content: string,
  input?: string,
  inputPattern?: RegExp,
  inputErrorMessage?: string
) => {
  return new Promise((resolve, reject) => {
    ElMessageBox.prompt(title, content, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern,
      inputErrorMessage,
      inputValue: input ?? ''
    })
      .then(({ value }) => {
        resolve(value)
      })
      .catch(() => {
        reject('cancel')
      })
  })
}

export const showConfirm = async (content: string, title?: string,confirmButtonText?:string) => {
  return await ElMessageBox.confirm(content, title ?? '提示', {
    confirmButtonText: confirmButtonText ?? '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true
  })
}

export function sleep(ms?: number) {
  return new Promise((resolve) => setTimeout(resolve, ms ?? 100))
}

export function inputPassword(
  svc?: Service,
  tip?: string,
  mapId?: string
): Promise<string> {
  return new Promise((resolve) => {
    ElMessageBox.prompt(`${tip ?? '请输入密码或AccessKey'}`, `${mapId ?? ''}需要密码`, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'password'
    })
      .then(({ value }) => {
        if (svc) {
          svc.addSecretKey(value)
        }
        resolve(value)
      })
      .catch(() => {
        resolve('')
      })
  })
}

export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
}
