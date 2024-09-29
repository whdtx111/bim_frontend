<template>
  <ElDialog v-model="visible" width="500">
    <ElForm
      v-model="formData"
      ref="form"
      size="default"
      :rules="rules"
      label-width="auto"
    >
      <ElFormItem label="分类编码名称" prop="name">
        <ElInput v-model="formData.name" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="版本" prop="name">
        <ElInput v-model="formData.name" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="创建人" prop="name">
        <ElInput v-model="formData.name" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="权限" prop="name">
        <ElInput v-model="formData.name" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="备注" prop="detail"></ElFormItem>
    </ElForm>
  </ElDialog>
</template>

<script lang="ts" setup>
import type { ClassifyCode } from '~~/lib/auth/services/codeSys'
import { ElDialog, ElForm, ElFormItem, ElInput, FormInstance } from 'element-plus'
const visible = ref<boolean>(false)
const formData = reactive<ClassifyCode>({
  name: '',
  id: '',
  version: '',
  creator: '',
  auth: '',
  detail: '',
  status: ''
})
const authList = [{ label: '所有人', value: 'all' }]
const rules = {
  name: [{ required: true }],
  version: [{ required: true }],
  creator: [{ required: true }],
  auth: [{ required: true }]
}

const open = (id?: string) => {
  visible.value = true
}

const close = () => {}

defineExpose({ open, close })

const form = ref<FormInstance>()
</script>
<style scoped lang="scss"></style>
