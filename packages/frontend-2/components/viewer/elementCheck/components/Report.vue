<template>
  <ElDialog
    v-model="dialog.visible"
    title="报告查看"
    class="dialog report-dialog"
    width="1200"
    destroy-on-close
    align-center
    draggable
    append-to-body
    @closed="handleClose"
  >
    <ViewerElementCheckComponentsReportPdf ref="reportPdfRef" v-bind="$attrs" />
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

<style lang="scss">
.report-dialog {
  padding: 0;
  .el-dialog__header {
    display: none;
  }
}
</style>
