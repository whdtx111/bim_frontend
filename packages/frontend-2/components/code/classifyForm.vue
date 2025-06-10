<template>
  <ElDialog
    v-model="visible"
    width="500"
    :title="formData.id ? '编辑系统编码' : '创建系统编码'"
  >
    <ElForm
      :model="formData"
      ref="form"
      size="default"
      :rules="rules"
      label-width="auto"
    >
      <ElFormItem label="分类编码名称" prop="name">
        <ElInput v-model="formData.name" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="版本" prop="version">
        <ElInput v-model="formData.version" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="创建人" prop="modifyUser">
        <ElInput v-model="formData.modifyUser" width="200"></ElInput>
      </ElFormItem>
      <ElFormItem label="权限" prop="auth">
        <ElSelect v-model="formData.auth" placeholder="请选择">
          <ElOption
            v-for="auth in EbsAuthList"
            :label="auth.label"
            :value="auth.value"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="备注" prop="detail">
        <ElInput v-model="formData.detail" width="200" type="textarea"></ElInput>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="visible = false" size="default">取消</ElButton>
        <ElButton type="primary" @click="submit" size="default">确认</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import type { ClassifyCode } from '~~/lib/auth/services/codeSys'
import { EbsAuthList } from '~~/pages/resourceSpace/enum'
import {
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  FormInstance,
  FormRules
} from 'element-plus'
import {
  addClassifyCode,
  updateClassifyCode,
  addPreClassifyCode
} from '~~/lib/auth/services/codeSys'
const visible = ref<boolean>(false)
const formData = ref<ClassifyCode>({
  name: '',
  id: '',
  version: '',
  modifyUser: '',
  auth: '',
  detail: '',
  status: '',
  user: '',
  isfinished: ''
})
const authList = [{ label: '所有人', value: 'all' }]
const props = defineProps<{
  source?: string
}>()
const rules = reactive<FormRules<ClassifyCode>>({
  name: [
    {
      required: true,
      trigger: 'change',
      message: '请输入'
    }
  ],
  version: [
    {
      required: true,
      trigger: 'change',
      message: '请输入'
    }
  ],
  modifyUser: [
    {
      required: true,
      trigger: 'change',
      message: '请输入'
    }
  ],
  auth: [
    {
      required: true,
      trigger: 'change',
      message: '请输入'
    }
  ]
})
const form = ref<FormInstance>()
const open = (data?: ClassifyCode) => {
  visible.value = true
  if (data) {
    formData.value = data
  } else {
    formData.value = {
      name: '',
      id: '',
      version: '',
      modifyUser: '',
      auth: '',
      detail: '',
      status: '',
      user: '',
      isfinished: ''
    }
  }
}

const resetForm = () => {
  formData.value = {
    name: '',
    id: '',
    version: '',
    modifyUser: '',
    auth: '',
    detail: '',
    status: '',
    user: '',
    isfinished: ''
  }
}

const emits = defineEmits<{
  (e: 'submitSuccess', data?: string | ClassifyCode): void
}>()

const submit = () => {
  form.value?.validate(async (flag) => {
    const { id, ...otherParams } = formData.value
    if (flag) {
      const res = formData.value.id
        ? await updateClassifyCode(formData.value)
        : props.source === 'SMARTLINK'
        ? await addPreClassifyCode(otherParams)
        : await addClassifyCode(otherParams)
      if (res.success) {
        visible.value = false
        if (formData.value.id) {
          emits('submitSuccess', formData.value)
        } else {
          emits('submitSuccess', res.data as string)
        }
        resetForm()
      }
    }
  })
}

const close = () => {}

defineExpose({ open, close })
</script>
<style scoped lang="scss"></style>
