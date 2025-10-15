<template>
  <ElDialog
    v-model="dialog.visible"
    title="重命名"
    class="dialog"
    width="450"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <section class="py-2">
      <ElInput
        v-model="form.name"
        placeholder="请输入文件名称"
        maxlength="100"
        show-word-limit
        clearable
        size="default"
      ></ElInput>
    </section>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          :loading="dialog.loading"
          size="default"
          type="primary"
          :disabled="!form.name"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

import { useUpdateModel } from '~/lib/projects/composables/modelManagement'
import { editDwg } from '~/lib/auth/services/model'
import { useMixpanel } from '~/lib/core/composables/mp'

const fetchService = new FetchService()

const updateModel = useUpdateModel()

const mp = useMixpanel()

const emits = defineEmits(['success'])

const props = defineProps({
  models: {
    type: Object
  },
  project: {
    type: Object
  }
})
const dialog = ref({
  visible: false,
  loading: false,
  data: {}
})

const form = ref({
  name: ''
})

const fileSuffix = computed(() => {
  function getFileExtension(fileName) {
    const regex = /\.[^.]+$/
    const match = fileName.match(regex)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return match ? match[0] : '' // 如果没有后缀则返回空字符串
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return getFileExtension(dialog.value.data.name)
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
  form.value = {
    ...unref(form),
    name: ''
  }
}

const handleOpen = (data) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    data
  }
}

const handleRenameModel = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id } = unref(dialog).data
    const params = {
      id,
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      name: form.value.name,
      projectId: props.project.id
    }
    const updatedModel = await updateModel(params)
    emits('success')
    handleClose()
    mp.track('Branch Action', { type: 'action', name: 'edit' })
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleRenameDrawing = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { mapId } = unref(dialog).data
    const { name } = unref(form)
    const params = {
      mapId,
      projectId: useRoute().params.id,
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      name: name + fileSuffix.value
    }
    const { success, msg } = (await editDwg(params)) as any
    if (success) {
      ElMessage.success('操作成功')
      emits('success')
      handleClose()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleRenameFile = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id } = unref(dialog).data
    const { name } = unref(form)
    const params = {
      id,
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      name: name + fileSuffix.value
    }
    const { success, msg } = (await fetchService.urlPost(
      '/sp/modelMain/rename.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
      emits('success')
      handleClose()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleConfirm = () => {
  const { fileType } = unref(dialog).data
  const commandActionMap = {
    model: handleRenameModel,
    drawing: handleRenameDrawing,
    file: handleRenameFile
  }
  commandActionMap[fileType]?.()
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
