<template>
  <ElDialog
    v-model="dialog.visible"
    title="新增角色"
    class="dialog"
    width="500"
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
      label-width="100"
      class="pr-6 pt-4"
    >
      <ElFormItem label="角色名称" prop="roleName">
        <ElInput
          v-model="form.roleName"
          placeholder="输入角色名称"
          clearable
          maxlength="20"
          show-word-limit
        ></ElInput>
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
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useAppStore } from '~/lib/core/helpers/pinia'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const activeUser = useActiveUser() as any

const appStore = useAppStore()
const formRef = ref()

const form = ref({
  roleName: '',
  description: ''
})
const rules = ref({
  roleName: [{ required: true, message: '必填', trigger: 'change' }]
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
      ...unref(form),
      modifyUser: unref(activeUser)?.name,
      streamId: appStore.projectId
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
