<template>
  <div ref="pdfContentRef">
    <ViewerElementCheckComponentsReportContent v-bind="$attrs" />
  </div>
</template>

<script lang="ts" setup>
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const pdfContentRef = ref()

const handlePreviewPDF = async () => {
  if (!pdfContentRef.value) return

  // 1. 将组件转为 Canvas
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const canvas = await html2canvas(pdfContentRef.value, {
    scale: 3, // 提升分辨率
    useCORS: true,
    logging: true,
    async: true, // 启用异步渲染
    ignoreElements: (el) => {
      return el.classList.contains('no-print') // 过滤干扰元素
    }
  })

  const imgUrl = canvas.toDataURL('image/jpeg', 1.0)

  const downloadImage = () => {
    const link = document.createElement('a')
    link.download = `preview-${new Date().getTime()}.jpg` // 使用时间戳避免重名
    link.href = imgUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  downloadImage() // 自动下载

  // 2. 计算 PDF 尺寸
  const imgWidth = 210 // A4宽度 210mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width

  // 3. 生成 PDF
  const pdf = new jsPDF('p', 'mm', 'a4')
  pdf.addImage(imgUrl, 'JPEG', 0, 0, imgWidth, imgHeight)

  // 4. 预览（不自动下载）
  const blob = pdf.output('blob')
  window.open(URL.createObjectURL(blob))
}

defineExpose({
  handlePreviewPDF
})
</script>

<style scoped lang="scss"></style>
