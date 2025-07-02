<template>
  <ElDialog
    v-model="dialog.visible"
    :title="getTitle"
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
        :placeholder="getPlaceholder"
        maxlength="20"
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
          :disabled="isDisabled"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
const props = defineProps({
  data: {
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

const getTitle = computed(() => {
  const titleCommandMap = {
    rename: '重命名',
    renameFolder: '重命名',
    createFolder: '新建文件夹'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return titleCommandMap[props.data?.command]
})

const getPlaceholder = computed(() => {
  const placeholderCommandMap = {
    rename: '请输入文件名称',
    renameFolder: '请输入文件夹名称',
    createFolder: '请输入文件夹名称'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return placeholderCommandMap[props.data?.command]
})

const isDisabled = computed(() => {
  const { command, node } = props.data
  const { name } = unref(form)
  if (!name) {
    return true
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (['rename', 'renameFolder'].includes(command)) {
    if (name === node.data.name) {
      return true
    }
  }
  return false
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

const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleConfirm = () => {}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
