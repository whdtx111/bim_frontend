<template>
  <ElForm ref="formRef" :model="form" label-width="auto" :rules="rules" size="default">
    <ElFormItem label="模板名称" prop="name">
      <ElInput v-model="form.name" placeholder="请输入模板名称" clearable />
    </ElFormItem>
    <ElFormItem label="模板位置" prop="location">
      <ElSelect v-model="form.location" placeholder="选择位置" clearable filterable>
        <ElOption
          v-for="{ value, label } in select.location"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElSelect>
    </ElFormItem>
    <ElFormItem v-if="['bom'].includes(templateType)" label="BOM类型" required>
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
        v-model:file-list="fileList"
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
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
            <span class="download">下载示例模板</span>
            <span>，根据示例模板规范数据格式</span>
          </div>
        </template>
      </ElUpload>
    </ElFormItem>
    <ElFormItem label="权限设置" required>
      <ElRadioGroup v-model="form.setting">
        <ElRadio
          v-for="{ label, value } in select.setting"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElRadioGroup>
    </ElFormItem>
    <ElFormItem label="添加描述" prop="desc">
      <ElInput
        v-model="form.desc"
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

const { templateTree } = useDataTemplateMixStore()

const props = defineProps({
  templateType: {
    type: String,
    required: true,
    default: 'wbs'
  }
})

const formRef = ref()
const form = ref({
  name: '',
  location: '',
  type: '2',
  setting: 'public',
  desc: '',
  modifyUser: ''
})
const rules = ref({
  name: [{ required: true, trigger: 'change', message: '必填' }],
  location: [{ required: true, trigger: 'change', message: '必填' }],
  modifyUser: [{ required: true, trigger: 'change', message: '必填' }]
})

const select = computed(() => {
  const { typeNameList } = templateTree
  const type = typeNameList
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    .filter((item: any) => ['2', '3'].includes(item.type))
    .map((item: any) => {
      return {
        label: item.name,
        value: item.type
      }
    })
  return {
    location: [],
    type,
    setting: [
      { label: '公开', value: 'public' },
      { label: '私有', value: 'private' }
    ]
  }
})

const handleValid = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return formRef.value.validate()
}

defineExpose({
  form,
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
          .download {
            color: var(--el-color-primary);
            cursor: pointer;
          }
        }
      }
    }
  }
}
</style>
