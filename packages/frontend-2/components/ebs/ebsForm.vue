<template>
  <ElDialog
    v-model="visible"
    :title="currentEbsItem.id ? '编辑EBS字典' : '新增EBS字典'"
    width="500"
  >
    <ElForm
      :model="currentEbsItem"
      size="default"
      label-width="auto"
      :rules="rules"
      ref="formRef"
    >
      <ElFormItem label="单位工程名称" prop="ebsName">
        <ElInput v-model="currentEbsItem.ebsName" />
      </ElFormItem>
      <ElFormItem label="编码" prop="ebsCode">
        <ElInput v-model="currentEbsItem.ebsCode" />
      </ElFormItem>
      <ElFormItem label="类型" prop="type">
        <ElSelect v-model="currentEbsItem.type" placeholder="请选择">
          <ElOption
            v-for="type in EbsTypeList"
            :label="type.label"
            :value="type.value"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="创建人" prop="modifyUser">
        <ElInput v-model="currentEbsItem.modifyUser" />
      </ElFormItem>
      <ElFormItem label="权限" prop="auth">
        <ElSelect v-model="currentEbsItem.auth" placeholder="请选择">
          <ElOption
            v-for="auth in EbsAuthList"
            :label="auth.label"
            :value="auth.value"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="备注" prop="detail">
        <ElInput v-model="currentEbsItem.detail" type="textarea" :rows="2" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="visible = false" size="default">取消</ElButton>
        <ElButton type="primary" @click="submitForm" size="default">确认</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { FormInstance, FormRules } from 'element-plus/es/components/form'
import type { EbsItem } from '~~/lib/auth/services/ebs'
import { EbsTypeList, EbsAuthList } from '~~/pages/resourceSpace/enum'

const visible = ref(false)
const currentEbsItem = ref<EbsItem>({
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  detail: ''
})

const formRef = ref<FormInstance>()
const rules = reactive<FormRules<EbsItem>>({
  ebsName: [{ required: true, trigger: 'change', message: '请输入' }],
  ebsCode: [{ required: true, trigger: 'change', message: '请输入' }],
  type: [{ required: true, trigger: 'change', message: '请输入' }],
  auth: [{ required: true, trigger: 'change', message: '请输入' }],
  source: [{ required: true, trigger: 'change', message: '请输入' }],
  modifyUser: [{ required: true, trigger: 'change', message: '请输入' }]
})

const open = (data?: EbsItem) => {
  visible.value = true
  if (data) {
    currentEbsItem.value = { ...data }
  } else {
    currentEbsItem.value = {
      ebsName: '',
      ebsCode: '',
      type: '',
      auth: '',
      detail: ''
    }
  }
}

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      emit('submit', currentEbsItem.value)
      visible.value = false
    }
  })
}

const emit = defineEmits<{
  (e: 'submit', val: EbsItem): void
}>()

defineExpose({ open, visible })
</script>
<style scoped lang="scss"></style>
