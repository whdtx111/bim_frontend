<template>
  <ElDialog
    v-model="dialog.visible"
    v-loading="dialog.loading"
    title="导入数据"
    class="dialog import-data-dialog"
    width="800"
    destroy-on-close
    draggable
  >
    <section class="import-explain">
      <div class="label">
        <span>1.导入说明</span>
      </div>
      <div class="content mt-2">
        <span>
          请先完成数据模板表的创建，导入Excel文件或Revit属性明细表，
          <span class="note">
            需要有数据模板表里的element id或EBS/WBS编码或构件编码对应的属性数据
          </span>
          才可以导入并自动录入至数据模板表中。
        </span>
      </div>
    </section>
    <section class="import-detail">
      <div class="label">
        <span>2.上传Excel或Revit属性明细表</span>
      </div>
      <div class="content">
        <ElUpload
          class="mt-3"
          ref="uploadRef"
          drag
          accept=".xls,.xlsx,"
          action="/wbe/sp/elementLibrary/uploadFile.do"
          v-model:file-list="upload.uploadFileList"
          :data="upload.data"
          name="file"
          :show-file-list="false"
          v-loading="upload.loading"
          :on-progress="handleUploadProgress"
          :on-success="handleUploadSuccess"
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
    </section>

    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton size="default" type="primary" @click="handleConfirm">导入</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { ElIcon } from 'element-plus'
import { useActiveUser } from '~/lib/auth/composables/activeUser'

const { activeUser } = useActiveUser()

const dialog = ref({
  visible: false,
  loading: false
})

const upload: any = ref({
  uploadFileList: [],
  fileList: [],
  loading: false,
  data: async () => {
    return {
      modifyUser: activeUser.value.name
    }
  }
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
const handleConfirm = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

const handleUploadProgress = () => {
  upload.value = {
    ...unref(upload),
    loading: true
  }
}
const handleUploadSuccess = (response: any) => {
  if (response.success) {
    ElMessage.closeAll()
    ElMessage({
      type: 'success',
      message: '文件上传成功'
    })
  }
  upload.value = {
    ...unref(upload),
    loading: false
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.import-data-dialog {
  .import-explain {
    margin-bottom: 1.5rem;
    .label {
      font-size: 16px;
      font-weight: 600;
      line-height: 22px;
    }
    .content {
      font-size: 14px;
      color: rgba(102, 112, 133, 1);
      line-height: 22px;
      .note {
        color: rgba(255, 125, 0, 1);
      }
    }
  }
  .import-detail {
    .label {
      font-size: 16px;
      font-weight: 600;
      line-height: 22px;
    }
    :deep .content {
      .el-upload-dragger {
        background-color: rgba(247, 248, 250, 1);
      }
    }
  }
}
</style>
