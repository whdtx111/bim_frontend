<template>
  <ElForm ref="formRef" :model="form" label-width="auto" :rules="rules" size="default">
    <ElFormItem label="模板名称" prop="name">
      <ElInput v-model="form.name" placeholder="请输入模板名称" clearable />
    </ElFormItem>
    <ElFormItem label="模板位置" prop="pid">
      <ElSelect v-model="form.pid" placeholder="选择位置" clearable filterable>
        <ElOption
          v-for="{ value, label } in select.pid"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElSelect>
    </ElFormItem>
    <ElFormItem v-if="['bom'].includes(templateType)" label="BOM类型" prop="type">
      <ElRadioGroup v-model="form.type">
        <ElRadio
          v-for="{ label, value } in select.type"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElRadioGroup>
    </ElFormItem>
    <ElFormItem
      v-if="['custom'].includes(templateType)"
      label="上传模板"
      required
      class="upload"
    >
      <ElUpload
        v-model:file-list="upload.fileList"
        accept=".xls, .xlsx,"
        :action="upload.action"
        :headers="upload.headers"
        :data="upload.data"
        :on-success="upload.success"
        :on-error="upload.error"
        :on-remove="upload.remove"
      >
        <ElButton plain>
          <span class="flex gap-1 items-center">
            <span><i class="el-icon iconfont icon-share-01 !text-lg"></i></span>
            <span>上传Excel数据模板</span>
          </span>
        </ElButton>
        <template #tip>
          <div class="el-upload__tip">
            <span>点击</span>
            <ElButton
              link
              type="text"
              class="download"
              :loading="loading"
              @click="handleDownload"
            >
              下载示例模板
            </ElButton>
            <span>，根据示例模板规范数据格式</span>
          </div>
        </template>
      </ElUpload>
    </ElFormItem>
    <ElFormItem label="权限设置" prop="auth">
      <ElRadioGroup v-model="form.auth">
        <ElRadio
          v-for="{ label, value } in select.auth"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElRadioGroup>
    </ElFormItem>
    <ElFormItem label="添加描述" prop="description">
      <ElInput
        v-model="form.description"
        type="textarea"
        placeholder="请输入描述内容"
        size="default"
        clearable
        :rows="3"
      />
    </ElFormItem>
    <ElFormItem label="创建模板人" prop="modifyUser">
      <ElInput v-model="form.modifyUser" placeholder="输入创建人名称" clearable />
    </ElFormItem>
  </ElForm>
</template>

<script lang="ts" setup>
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { useUserStore } from '~/store/user'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const { templateTree } = useDataTemplateMixStore()

const props = defineProps({
  templateType: {
    type: String,
    required: true,
    default: 'wbs'
  }
})

const loading = ref(false)
const userStore = useUserStore()

const formRef = ref()
const form = ref({
  name: '',
  pid: '',
  type: '',
  fileId: '',
  auth: 'public',
  description: '',
  modifyUser: ''
})
const rules = ref({
  name: [{ required: true, trigger: 'change', message: '必填' }],
  pid: [{ required: true, trigger: 'change', message: '必填' }],
  type: [{ required: true, trigger: 'change', message: '必填' }],
  auth: [{ required: true, trigger: 'change', message: '必填' }],
  modifyUser: [{ required: true, trigger: 'change', message: '必填' }]
})

const upload = ref({
  fileList: [],
  action: '/wbe/sp/newTemplate/uploadTemplateFile.do',
  data: {
    type: '4'
  },
  headers: {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    Authorization: `${userStore.token}`
  },
  success: (response: any) => {
    const {
      data: { id: fileId }
    } = response
    form.value = {
      ...unref(form),
      fileId
    }
  },
  error: (response: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const { msg } = JSON.parse(response.message)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  },
  remove: async () => {
    const params = {
      id: unref(form).fileId
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/newTemplate/deleteBomFile.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
    } else {
      ElMessage.error(msg)
    }
  }
})

const select = computed(() => {
  const { typeNameList, dataList } = templateTree
  const type = typeNameList
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    .filter((item: any) => ['2', '3'].includes(item.type))
    .map((item: any) => {
      return {
        label: item.name,
        value: item.type
      }
    })
  const pid = dataList
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    .filter((item: any) => ['0'].includes(item.type))
    .map((item: any) => {
      return {
        label: item.name,
        value: item.id
      }
    })
  return {
    pid,
    type,
    auth: [
      { label: '公开', value: 'public' },
      { label: '私有', value: 'private' }
    ]
  }
})

const handleSetFieldDefault = ({ pid = '' } = {}) => {
  form.value = {
    ...unref(form),
    pid,
    type: props?.templateType === 'custom' ? '4' : '2'
  }
}

const handleValid = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return await formRef.value.validate()
}

const handleDownload = async () => {
  try {
    loading.value = true
    const params = {}
    await fetchService.download('/sp/newTemplate/downloadTemplate.do', params)
  } finally {
    loading.value = false
  }
}

defineExpose({
  form,
  handleSetFieldDefault,
  handleValid
})
</script>

<style scoped lang="scss">
:deep .upload {
  .el-form-item__content {
    width: 100%;
    > div {
      width: inherit;
      .el-upload {
        &__tip {
          font-size: 12px;
          font-weight: 500;
          color: #667085;
          display: flex;
          align-items: center;
          .download {
            color: var(--el-color-primary);
            cursor: pointer;
            font-size: 12px;
          }
        }
      }
    }
  }
}
</style>
