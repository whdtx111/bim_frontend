<template>
  <ElDialog
    v-model="dialog.visible"
    title="创建用户"
    class="dialog"
    width="400"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    @closed="handleClose"
    append-to-body
  >
    <ElForm
      ref="formRef"
      :model="form"
      :rules="rules"
      size="default"
      label-position="top"
    >
      <ElFormItem label="用户名称" prop="name">
        <ElInput
          v-model="form.username"
          placeholder="输入用户名称"
          clearable
          maxlength="20"
          show-word-limit
          prefix-icon="User"
        ></ElInput>
      </ElFormItem>
      <ElFormItem label="用户密码" prop="password">
        <ElInput
          v-model="form.password"
          type="password"
          show-password
          placeholder="输入用户密码"
          prefix-icon="Lock"
          clearable
        ></ElInput>
      </ElFormItem>
      <ElFormItem label="手机号" prop="phone">
        <ElInput
          v-model="form.phone"
          placeholder="输入手机号"
          clearable
          maxlength="11"
          show-word-limit
          prefix-icon="Iphone"
        ></ElInput>
      </ElFormItem>
      <ElFormItem label="邮箱" prop="email">
        <ElInput
          v-model="form.email"
          placeholder="输入邮箱"
          clearable
          prefix-icon="Message"
        ></ElInput>
      </ElFormItem>
      <ElFormItem label="是否订阅" prop="isSubscribe" required>
        <ElRadioGroup v-model="form.isSubscribe">
          <ElRadio value="1">是</ElRadio>
          <ElRadio value="0">否</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          size="default"
          type="primary"
          @click="handleConfirm"
          :loading="dialog.loading"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const formRef = ref()

const form = ref({
  username: '',
  password: '',
  phone: '',
  email: '',
  isSubscribe: '1'
})
const rules = ref({
  username: [{ required: true, message: '必填', trigger: 'change' }],
  phone: [
    { required: true, message: '必填', trigger: 'change' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号码有误', trigger: 'change' }
  ],
  email: [
    { required: true, message: '必填', trigger: 'change' },
    { type: 'email', message: '邮箱格式有误', trigger: 'change' }
  ]
})
const dialog = ref({
  visible: false,
  loading: false
})

const handleClose = () => {
  formRef.value.resetFields()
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

const handleConfirm = async () => {
  await formRef.value.validate()
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const params = {
      ...unref(form)
    }
    const { success, data } = (await fetchService.post(
      '/sp/role/addSLRole.do',
      params
    )) as any
    if (success) {
      ElMessage.success('新增成功')
      emits('success', data)
      handleClose()
    }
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

<style scoped lang="scss"></style>
