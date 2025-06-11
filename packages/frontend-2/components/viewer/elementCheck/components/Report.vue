<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="报告查看"
      class="dialog report-dialog"
      width="1000"
      destroy-on-close
      align-center
      draggable
      append-to-body
      @closed="handleClose"
    >
      <ViewerElementCheckComponentsReportPdf ref="reportPdfRef" v-bind="$attrs" />
    </ElDialog>
  </ClientOnly>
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
}

const handlePreviewPDF = () => {
  reportPdfRef.value.handlePreviewPDF()
}

defineExpose({
  handleOpen,
  handlePreviewPDF
})
</script>

<style lang="scss">
.report-dialog {
  padding: 0 !important;
  .el-dialog__header {
    display: none;
  }
}
</style>
