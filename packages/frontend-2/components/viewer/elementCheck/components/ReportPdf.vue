<template>
  <ClientOnly>
    <Vue3Html2pdf
      ref="html2PdfRef"
      :show-layout="false"
      :float-layout="true"
      :enable-download="false"
      :preview-modal="true"
      filename="沙特0415项目校验报告"
      :paginate-elements-by-height="1400"
      :pdf-quality="3"
      :manual-pagination="false"
      pdf-format="a4"
      pdf-orientation="portrait"
    >
      <template #pdf-content>
        <ViewerElementCheckComponentsReportContent />
      </template>
    </Vue3Html2pdf>
  </ClientOnly>
</template>

<script lang="ts" setup>
import Vue3Html2pdf from 'vue3-html2pdf'

const html2PdfRef = ref()

const handlePreviewPDF = async () => {
  try {
    await nextTick()
    debugger
    // 2. 配置生成参数
    const config = {
      margin: [10, 15],
      image: {
        type: 'jpeg',
        quality: 1
      },
      html2canvas: {
        scale: 2.5,
        useCORS: true,
        async: true,
        logging: true,
        onclone: (clonedDoc, a, b) => {
          debugger
        }
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4'
      }
    }

    // 3. 执行生成
    await html2PdfRef.value.generatePdf({
      ...config,
      pagebreak: {
        mode: 'css',
        before: '.page-break'
      }
    })
  } catch (error) {
    console.error('生成失败:', error)
    ElMessage.error('PDF生成失败，请检查控制台')
  }
}

defineExpose({
  handlePreviewPDF
})
</script>

<style scoped lang="scss"></style>
