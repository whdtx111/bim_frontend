import { MaybeRef } from '@vueuse/core'
import { ensureError, MaybeNullOrUndefined, Nullable, Optional } from '@speckle/shared'
import { useServerFileUploadLimit } from '~~/lib/common/composables/serverInfo'
import { UploadableFileItem, UploadFileItem } from '~~/lib/form/composables/fileUpload'
import { importFile } from '~~/lib/core/api/fileImport'
import { useAuthCookie } from '~~/lib/auth/composables/auth'
import { BlobUploadStatus } from '~~/lib/core/api/blobStorage'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { ensureAbsoluteApiOrigin } from '~~/lib/core/utils/apiOrigin'

let intervalId: ReturnType<typeof setInterval>
let timeoutId: ReturnType<typeof setTimeout>
const maxDuration = 30000 // 请求 状态 30秒 上限
const interval = 2000 // 0.8秒

export function useFileImport(params: {
  projectId: MaybeRef<string>
  modelName?: MaybeRef<MaybeNullOrUndefined<string>>
}) {
  const { projectId, modelName } = params
  const {
    public: { SMARTLINK_API_JAVA }
  } = useRuntimeConfig()

  // const { maxSizeInBytes } = useServerFileUploadLimit()
  const { maxSizeInBytes } = {
    maxSizeInBytes: 1024 * 1024 * 1000
  }
  const authToken = useAuthCookie()
  const {
    public: { apiOrigin }
  } = useRuntimeConfig()

  const accept = ref('.ifc,.stl,.obj,.rvt')
  const upload = ref(null as Nullable<UploadFileItem>)
  const isUploading = ref(false)

  let onFileUploadedCb: Optional<(file: UploadFileItem) => void> = undefined
  const onFileUploaded = (cb: (file: UploadFileItem) => void) => {
    onFileUploadedCb = cb
  }

  const mp = useMixpanel()
  const onFilesSelected = async (params: {
    files: UploadableFileItem[]
    streamId?: string
    userId?: string
    branchId?: string
    branchName?: string
  }) => {
    if (isUploading.value || !authToken.value) return
    const file = params.files[0]
    if (!file) return

    upload.value = {
      ...file,
      result: undefined,
      progress: 0
    }

    if (file.error) {
      return
    }

    upload.value = {
      ...file,
      result: undefined,
      progress: 0
    }
    isUploading.value = true
    const extension = file.file.name.split('.').pop()
    if (extension === 'rvt') {
      const headers: Record<string, string> = {
        filename: file.file.name,
        userId: params.userId || '',
        streamId: params.streamId || '',
        branchId: params.branchId || '',
        branchName: params.branchName || ''
      }
      //db没切换 只能先写死了
      // const headers = {
      //   filename: file.file.name,
      //   userId: '647a383b64',
      //   streamId: 'd3b740c96b'
      // }
      // const blob = new Blob([file.file], { type: 'application/octet-stream' })
      const formData = new FormData()
      formData.append('file', file.file)
      // 使用 fetch 发送文件
      let ip = '127.0.0.1'
      fetch(SMARTLINK_API_JAVA + '/sp/revit/revitSlb.do', {
        method: 'POST',
        body: formData,
        headers
      })
        .then((response) => response.json())
        .then((data) => {
          if (upload.value) upload.value.progress = 20
          isUploading.value = true
          ip = data.data.ip
        })
        .catch((error) => {
          if (upload.value)
            upload.value.result = {
              uploadStatus: BlobUploadStatus.Failure,
              uploadError: ensureError(error).message,
              formKey: 'file'
            }
        })
      intervalId = setInterval(() => checkProgress(upload, ip), interval)
      timeoutId = setTimeout(stopRequests, maxDuration)
    } else {
      try {
        const res = await importFile(
          {
            file: upload.value.file,
            projectId: unref(projectId),
            modelName: unref(modelName) || undefined,
            authToken: authToken.value,
            apiOrigin: ensureAbsoluteApiOrigin(apiOrigin)
          },
          {
            onProgress: (percentage) => {
              if (upload.value) upload.value.progress = percentage
            }
          }
        )
        upload.value.result = res

        mp.track('Upload Action', {
          type: 'action',
          name: 'create',
          source: unref(modelName) ? 'model card' : 'empty card'
        })

        onFileUploadedCb?.(upload.value)
      } catch (e) {
        upload.value.result = {
          uploadStatus: BlobUploadStatus.Failure,
          uploadError: ensureError(e).message,
          formKey: 'file'
        }
      } finally {
        upload.value.progress = 100
        isUploading.value = false
      }
    }
  }

  function checkProgress(upload: any, ip: string) {
    fetch(SMARTLINK_API_JAVA + '/sp/revit/getProgress.do?ip=' + ip)
      .then((response) => {
        return response.json()
      })
      .then((data) => {
        const status = data.data.uploadState
        switch (status) {
          case 0:
            break
          case -1:
            if (upload.value)
              upload.value.result = {
                uploadStatus: BlobUploadStatus.Failure,
                uploadError: '文件上传失败',
                formKey: 'file'
              }
            stopRequests()
            break
          case 1:
            if (upload.value) upload.value.progress = 60
            break
          case 2:
            if (upload.value) upload.value.progress = 100
            isUploading.value = false
            stopRequests()
            break
          default:
            break
        }
      })
      .catch((error) => {
        if (upload.value)
          upload.value.result = {
            uploadStatus: BlobUploadStatus.Failure,
            uploadError: ensureError(error).message,
            formKey: 'file'
          }
      })
  }

  function stopRequests() {
    clearInterval(intervalId)
    clearTimeout(timeoutId)
  }

  return {
    maxSizeInBytes,
    onFilesSelected,
    accept,
    upload,
    isUploading,
    onFileUploaded
  }
}
