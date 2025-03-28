<template>
  <ElDialog
    v-model="dialog.visible"
    title="扩容订阅"
    class="dialog"
    width="400"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <ElForm
      ref="formRef"
      :model="form"
      :rules="rules"
      size="default"
      label-position="top"
    >
      <ElFormItem label="当前订阅用户">
        <div class="flex items-center justify-around w-full">
          <div class="flex items-center gap-1">
            <ElAvatar :src="form.userAvatar" size="small"></ElAvatar>
            <span>{{ form.userName }}</span>
          </div>
          <div>{{ form.configName }}</div>
        </div>
        <ElDivider class="!mt-3 !mb-0" />
      </ElFormItem>
      <ElFormItem label="扩充容量" prop="storage">
        <ElInput
          v-model.number="form.storage"
          placeholder="输入数量,1-999"
          class="!w-full"
          clearable
        >
          <template #append>
            <ElSelect v-model="form.storageUnit" class="!w-[80px]">
              <ElOption
                v-for="{ value, label } in select.storageUnit"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </template>
        </ElInput>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          size="default"
          type="primary"
          :loading="dialog.loading"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>
<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { ElOption } from 'element-plus'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const formRef = ref()

const form = ref({
  userId: '',
  configName: '',
  userSearchList: [],
  userSelect: {},
  configId: '',
  storage: '',
  storageUnit: 'G'
})

const select = ref({
  storageUnit: [
    { label: 'G', value: 'G' },
    { label: 'T', value: 'T' }
  ]
})

const rules: any = ref({
  storage: [
    {
      type: 'number',
      required: true,
      min: 1,
      max: 999,
      message: '请输入1到999之间的数字'
    },
    {
      validator: (rule: never, value: never, callback: any) => {
        if (Number.isInteger(value)) {
          callback()
        } else {
          callback(new Error('请输入整数'))
        }
      }
    }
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
const handleOpen = (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  form.value = {
    ...unref(form),
    ...row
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
