<template>
  <FormFileUploadZone
    ref="uploadZone"
    v-slot="{ isDraggingFiles }"
    :disabled="isUploading"
    :size-limit="maxSizeInBytes"
    :accept="accept"
    class="flex items-center"
    @files-selected="fileSelected"
  >
    <div
      class="w-full h-full border-dashed border-2 rounded-md p-4 flex items-center justify-center text-sm"
      :class="[getDashedBorderClasses(isDraggingFiles)]"
    >
      <div
        v-if="fileUpload"
        class="max-w-sm p-2 flex flex-col justify-center space-y-1 text-foreground-2"
      >
        <span class="text-center">
          {{ fileUpload.file.name }}
        </span>
        <span
          v-if="errorMessage"
          class="text-danger inline-flex space-x-1 items-center text-center"
        >
          <ExclamationTriangleIcon class="h-4 w-4" />
          <span>{{ errorMessage }}</span>
        </span>
        <div
          v-if="fileUpload.progress > 0"
          :class="[' w-full mt-2', progressBarClasses]"
          :style="progressBarStyle"
        />
      </div>
      <span
        v-else
        class="text-foreground-2 text-center leading-7"
        :class="isModelCardVariant ? ' opacity-50 group-hover:opacity-100' : ''"
      >
        使用我们的
        <FormButton link size="sm" to="/downloads">连接器</FormButton>
        发布一份{{ modelName ? '' : '新视图' }}版本{{ modelName || '项目' }},
        或者在这里拖放IFC/OBJ/STL文件.
      </span>
    </div>
  </FormFileUploadZone>
</template>
<script setup lang="ts">
import { useFileImport } from '~~/lib/core/composables/fileImport'
import { useFileUploadProgressCore } from '~~/lib/form/composables/fileUpload'
import { ExclamationTriangleIcon } from '@heroicons/vue/24/solid'
import { Nullable } from '@speckle/shared'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

const { activeUser } = useActiveUser()

const props = defineProps<{
  projectId: string
  modelName?: string
}>()

const {
  maxSizeInBytes,
  onFilesSelected,
  accept,
  upload: fileUpload,
  isUploading
} = useFileImport(toRefs(props))

const fileSelected = async (params) => {
  if (!params.files[0]) return
  const file = params.files[0]
  const extension = file.file.name.split('.').pop()

  if (extension === 'rvt') {
    const headers = {
      filename: file.file.name,
      userId: activeUser.value.id,
      streamId: props.projectId
    }
    //db没切换 只能先写死了
    // const headers = {
    //   filename: file.file.name,
    //   userId: '647a383b64',
    //   streamId: 'd3b740c96b'
    // }
    const blob = new Blob([file.file], { type: 'application/octet-stream' })
    // 使用 fetch 发送文件
    fetch('/upload/uploadFile', {
      method: 'POST',
      body: blob,
      headers
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Success:', data)
      })
      .catch((error) => {
        console.error('Error:', error)
      })
  } else {
    await onFilesSelected(params)
  }
}

const { errorMessage, progressBarClasses, progressBarStyle } =
  useFileUploadProgressCore({
    item: fileUpload
  })

const uploadZone = ref(
  null as Nullable<{
    triggerPicker: () => void
  }>
)

const isModelCardVariant = computed(() => !!props.modelName)

const getDashedBorderClasses = (isDraggingFiles: boolean) => {
  if (isDraggingFiles) return 'border-primary'
  if (errorMessage.value) return 'border-danger'

  return isModelCardVariant.value ? 'border-blue-500/10' : 'border-outline-2'
}

const triggerPicker = () => {
  uploadZone.value?.triggerPicker()
}

defineExpose({
  triggerPicker
})
</script>
