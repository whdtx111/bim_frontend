<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="导入Excel文件"
      class="dialog"
      width="900"
      destroy-on-close
      align-center
      :close-on-click-modal="false"
      draggable
      append-to-body
      @closed="handleClose"
    >
      <div class="upload-content">
        <div class="title mb-1">1.下载模版或直接导入已有标准解析</div>
        <div class="tips">在本地文件中，按照模板提示完善模版数据信息；若已有相关标准，直接导入解析文件生成规则</div>

       <div class="pt-4 pb-6">
         <ElButton icon="Download" size="default" :loading = "dialog.downloadLoading" @click = "handleDownload">下载模板</ElButton>
       </div>

        <div class="title mb-3">2.上传填写完的Excel模版</div>

        <ElUpload
          ref="uploadRef"
          v-model:file-list = "dialog.fileList"
          drag
          :limit="1"
          accept=".xls, .xlsx,"
          :auto-upload="false"
          :http-request="handleFilesChange"
        >
          <ElIcon class="el-icon--upload" size="64">
            <UploadFilled />
          </ElIcon>
          <div class="el-upload__text title">
            点击
            <em>上传</em>
            或拖拽文件到此区域上传
          </div>
          <span class="tips">支持XLS、XLSX格式，仅可上传 1 个文件</span>
        </ElUpload>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" @click="handleClose">取消</ElButton>
          <ElButton
            size="default"
            type="primary"
            :loading="dialog.loading"
            :disabled = "dialog.fileList.length < 1"
            @click="handleConfirm"
          >
            确定
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const emits = defineEmits(['success'])
const uploadRef = ref()

const dialog = ref({
  visible: false,
  loading: false,
  downloadLoading : false,
  fileList : []
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false,
    fileList: []
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleUploadExcel = () => {
  uploadRef.value?.submit()
}

const handleDownload = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      downloadLoading: true
    }
    const params = {

    }
    await fetchService.download('/sp/encoding/uploadLibrary.do',params)
  }finally {
    dialog.value = {
      ...unref(dialog),
      downloadLoading: false
    }
  }
}

const handleFilesChange = async (file: any) => {
  try {
    dialog.value = {
      ...unref(dialog),
      downloadLoading: true
    }
    const formData = new FormData()
    formData.append('file', file.file)
    const res = await fetchService.upload('/sp/encoding/uploadLibrary.do',formData)
    if (res.ok) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
      emits('success')
      handleClose()
    }
  }finally {
    dialog.value = {
      ...unref(dialog),
      downloadLoading: false
    }
  }
}

const handleConfirm = () => {
  handleUploadExcel()
}

defineExpose({
  handleOpen
})

</script>

<style scoped lang="scss">
.upload-content {
  .title {
    font-size: 16px;
    font-weight: 600;
    color: #4e5969;
  }

  .tips {
    font-family: PingFang SC;
    font-size: 14px;
    font-weight: 400;
    color: #86909c;
  }

  :deep .el-upload{
    &-dragger {
      background: #f7f8fa;
      .el-icon--upload{
        color : #4080ff;
      }
    }
  }
}
</style>
