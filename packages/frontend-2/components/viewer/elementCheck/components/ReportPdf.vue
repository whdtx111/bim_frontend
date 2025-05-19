<template>
  <div ref="pdfContentRef" class="pdf-container">
    <ViewerElementCheckComponentsReportContent v-bind="$attrs" />
  </div>
</template>

<script lang="ts" setup>
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const pdfContentRef = ref<HTMLElement>()

const handlePreviewPDF = async () => {
  if (!pdfContentRef.value) return

  try {
    // A4尺寸参数（单位：pt）
    const A4_WIDTH = 595.28
    const A4_HEIGHT = 841.89
    const MARGIN = 40
    const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2
    const DPI_SCALE = 2

    // 生成高清Canvas
    const canvas = await html2canvas(pdfContentRef.value, {
      scale: DPI_SCALE,
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: 0,
      windowWidth: pdfContentRef.value.scrollWidth,
      windowHeight: pdfContentRef.value.scrollHeight
    })

    if (!canvas) throw new Error('Canvas生成失败')

    // 计算分页参数
    const pageHeight = (CONTENT_WIDTH / canvas.width) * canvas.height
    const totalPages = Math.ceil(pageHeight / A4_HEIGHT)

    // 初始化PDF
    const pdf = new jsPDF('p', 'pt', 'a4')
    let positionY = 0

    // 分页处理
    for (let i = 0; i < totalPages; i++) {
      if (i > 0) pdf.addPage()

      // 计算当前页内容高度
      const sliceHeight = Math.min(
        canvas.height - positionY,
        (A4_HEIGHT / CONTENT_WIDTH) * canvas.width
      )

      // 创建分页Canvas
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight

      const ctx = pageCanvas.getContext('2d')!
      ctx.drawImage(
        canvas,
        0,
        positionY,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight
      )

      // 添加至PDF
      pdf.addImage(
        pageCanvas.toDataURL('image/jpeg', 0.9),
        'JPEG',
        MARGIN,
        MARGIN,
        CONTENT_WIDTH,
        (sliceHeight / canvas.width) * CONTENT_WIDTH
      )

      positionY += sliceHeight
    }

    // 生成预览
    const blob = pdf.output('blob')
    window.open(URL.createObjectURL(blob))
  } catch (error) {
    console.error('PDF生成错误:', error)
  }
}

defineExpose({ handlePreviewPDF })
</script>

<style scoped>
.pdf-container {
  position: relative;
  width: 100%;
  background: white;
}
.pdf-container ::v-deep * {
  visibility: visible !important;
  page-break-inside: avoid;
}
</style>
