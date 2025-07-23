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
        <span>导入说明</span>
      </div>
      <div class="content mt-2">
        <span>
          导入Excel文件或通过API接口获取数据，
          <span class="note">
            需要有数据模板表里的element id或EBS/WBS编码或构件编码对应的属性数据
          </span>
          才可以导入并自动录入至数据模板表中。
        </span>
      </div>
    </section>
    <section class="import-select">
      <ElSegmented
        v-model="segment.active"
        :options="segment.options"
        :props="segment.props"
        size="default"
      />
      <template v-if="segment.active === 'excel'">
        <ElUpload
          ref="uploadRef"
          v-model:file-list="upload.uploadFileList"
          v-loading="dialog.loading"
          class="mt-3"
          drag
          :limit="1"
          accept=".xls,.xlsx,"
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
      </template>
      <template v-else>
        <div class="select">
          <div class="label">选择推送数据</div>
          <ElSelect
            v-model="form.bomFileId"
            placeholder="选择推送数据"
            clearable
            size="default"
            class="!w-[50%]"
          >
            <ElOption
              v-for="item in select.bomFiles"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </div>
      </template>
    </section>

    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          size="default"
          type="primary"
          :disabled="getBtnDisabled"
          :loading="dialog.loading"
          @click="handleConfirm"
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
import { FetchService } from '~/lib/server/fetch/service'
import { isEmpty } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const fetchService = new FetchService()
const appStore = useAppStore()

const { activeUser } = useActiveUser()

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const dialog = ref({
  visible: false,
  loading: false
})

const segment = ref({
  active: 'excel',
  options: [
    {
      value: 'excel',
      label: '通过Excel导入'
    },
    {
      value: 'api',
      label: '通过接口导入'
    }
  ],
  props: {
    label: 'label',
    value: 'value'
  }
})

const form: any = ref({
  bomFileId: ''
})

const select = ref({
  bomFiles: []
})

const uploadRef = ref()
const upload: any = ref({
  uploadFileList: []
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.value.currentNode.data ?? {})

const getBtnDisabled = computed(() => {
  const { uploadFileList } = unref(upload)
  const { bomFileId } = unref(form)
  const { active } = unref(segment)
  if (active === 'excel') {
    return isEmpty(uploadFileList)
  }
  if (active === 'api') {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return !isNaN(bomFileId)
  }
})
const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
  form.value = {
    ...unref(form),
    bomFileId: ''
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
  handleGetBomFileList()
}
const handleConfirm = () => {
  const { active } = unref(segment)
  const { id: templateId } = unref(currentTreeNodeData)
  if (active === 'api') {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    handleBindBomId(templateId)
  } else {
    if (!templateId) {
      ElMessage.warning('请选择一个数据交换模板')
      return false
    }
    uploadRef.value?.submit()
  }
}

const handleBindBomId = async (templateId: string) => {
  dialog.value = {
    ...unref(dialog),
    loading: true
  }
  try {
    const { bomFileId: bomId } = unref(form)
    const params = {
      templateId,
      bomId
    }
    const url = '/sp/newTemplate/addBomId.do'
    const { success, msg } = (await fetchService.bodyPost(url, params)) as any
    if (success) {
      ElMessage.success('操作成功')
      handleClose()
      await dataTemplateMixStore.getTemplateTree()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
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

const handleGetBomFileList = async () => {
  const { id: streamId, modelId: branchId } = useRoute().params
  const params = {
    streamId,
    branchId
  }
  const url = '/bff/psql/plugin-booms/list'
  const { success, data } = (await fetchService.get(url, params)) as any
  if (success) {
    select.value = {
      ...unref(select),
      bomFiles: data?.map((item: any) => {
        return {
          label: item.detail,
          value: item.id
        }
      })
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

  .import-select {
    .el-segmented {
      background-color: #eaecf0;
      --el-segmented-item-selected-color: var(--el-color-primary);
      --el-segmented-item-selected-bg-color: #fff;

      &__item {
        &.is-selected {
          .el-segmented__item-label {
            color: var(--el-color-primary);
          }
        }
      }
    }

    :deep .el-upload-dragger {
      background-color: rgba(247, 248, 250, 1);
    }

    .select {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 24px 12px 120px 12px;
      .label {
        font-weight: 700;
        font-size: 14px;
        color: #344054;
      }
    }
  }
}
</style>
