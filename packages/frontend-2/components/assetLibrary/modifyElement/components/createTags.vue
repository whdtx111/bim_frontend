<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="新增标签"
      class="dialog"
      width="480px"
      append-to-body
      align-center
      draggable
      @close="handleClose"
    >
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        size="default"
        label-width="100"
        class="pr-6 pt-4"
      >
        <ElFormItem label="标签名称" prop="name">
          <ElInput
            v-model="form.name"
            placeholder="输入标签名称"
            clearable
            maxlength="20"
            show-word-limit
          ></ElInput>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div>
          <el-button size="default" @click="handleClose">取消</el-button>
          <el-button size="default" type="primary" @click="handleSubmit(formRef)">
            创建
          </el-button>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
const emits = defineEmits(['success'])
const dialog = ref({
  visible: false
})
const formRef = ref()
const form = ref({
  name: ''
})
const rules = ref({
  name: [{ required: true, message: '必填', trigger: 'change' }]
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

const handleSubmit = (formEl: any) => {
  if (!formEl) return
  formEl.validate(async (valid: boolean) => {
    if (valid) {
      ElMessage.success('创建成功')
      emits('success', form.value.name)
      handleClose()
    }
  })
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
