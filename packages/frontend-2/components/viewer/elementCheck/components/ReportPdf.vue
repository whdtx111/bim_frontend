<template>
  <ViewerElementCheckComponentsReportContent v-bind="$attrs" ref="reportContentRef" />
</template>

<script lang="ts" setup>
import { outputPDF } from './pdf-print'

const reportContentRef = ref<HTMLElement>()

const handlePreviewPDF = async () => {
  const { logoRef, contentRef, footerRef, projectInfo } = reportContentRef.value as any
  debugger
  try {
    await outputPDF({
      element: contentRef,
      footer: logoRef,
      header: footerRef,
      filename: `【${projectInfo.project?.name}】校验报告`,
      orientation: 'portrait'
    })
  } catch (error) {
    const base = '导出失败'
  } finally {
  }
}

defineExpose({ handlePreviewPDF })
</script>

<style scoped></style>
