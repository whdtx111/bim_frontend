<template>
  <ElDialog
    v-model="dialog.visible"
    title="导入数据"
    class="dialog import-data-dialog"
    width="800"
    destroy-on-close
    draggable
    :close-on-click-modal="false"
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
          :limit="1"
          accept=".xls,.xlsx,"
          v-loading="dialog.loading"
          v-model:file-list="upload.uploadFileList"
          :auto-upload="false"
          :http-request="handleFileHttpRequest"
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
        <ElButton
          size="default"
          type="primary"
          :disabled="upload.uploadFileList?.length !== 1"
          @click="handleConfirm"
          :loading="dialog.loading"
        >
          导入
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { ElIcon } from 'element-plus'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useAppStore } from '~/lib/core/helpers/pinia'

const appStore = useAppStore()

const { activeUser } = useActiveUser()

const dialog = ref({
  visible: false,
  loading: false
})

const uploadRef = ref()
const upload: any = ref({
  uploadFileList: []
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
  upload.value = {
    ...unref(upload),
    uploadFileList: []
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}
const handleConfirm = () => {
  const { templateId } = appStore
  if (!templateId) {
    ElMessage.warning('请选择一个数据交换模板')
    return false
  }
  uploadRef.value?.submit()
}

const handleFileHttpRequest = async (file: any) => {
  const { templateId, projectId, modelId } = appStore
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { data: commitId } = await appStore.getResourceId(modelId)
    const formData = new FormData()
    formData.append('file', file.file)
    formData.append('modifyUser', activeUser.value.name)
    formData.append('templateId', templateId)
    formData.append('streamId', projectId)
    formData.append('branchId', modelId)
    formData.append('commitId', commitId)
    fetch('/bff/bff/psql/template/elementExcel', {
      method: 'POST',
      body: formData
    }).then((res: any) => {
      if (res.ok) {
        ElMessage({
          type: 'success',
          message: '文件上传成功'
        })
        handleClose()
      }
    })
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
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
