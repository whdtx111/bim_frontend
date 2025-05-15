<template>
  <ElDialog
    v-model="dialog.visible"
    title="报告查看"
    class="dialog"
    width="1200"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <ViewerElementCheckComponentsReportContent />
    <ViewerElementCheckComponentsReportPdf ref="reportPdfRef" />
  </ElDialog>
</template>

<script lang="ts" setup>
const reportPdfRef = ref()
const dialog = ref({
  visible: false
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
    setTimeout(() => {
      reportPdfRef.value.handlePreviewPDF()
    }, 500) // 根据表格复杂度调整延迟时间
  })
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
