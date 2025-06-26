<template>
  <ElDialog
    v-model="dialog.visible"
    title="构件关联编辑"
    class="dialog"
    width="1200"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <ModelTree ref="modelTreeRef" />
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          :loading="dialog.loading"
          size="default"
          type="primary"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import ModelTree from './createTemplate/ModelTree.vue'

const modelTreeRef = ref()

const dialog = ref({
  visible: false,
  loading: false,
  data: {}
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  nextTick(() => {
    // modelTreeRef.value.handleGetModelTreeData()
  })
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
