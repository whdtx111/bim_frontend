<template>
  <ElDialog
    v-model="dialog.visible"
    title="创建用户订阅"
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
      <ElFormItem label="选择用户" prop="userSearch">
        <ElAutocomplete
          v-model="form.userName"
          placeholder="搜索用户名或电子邮件"
          class="flex-1 input-select"
          clearable
          value-key="name"
          :trigger-on-focus="false"
          :fetch-suggestions="handleGetUserSearchList"
          @select="handleSelectUser"
          @clear="handleClearUser"
        >
          <template #prefix>
            <Transition>
              <ElImage
                v-if="form.userSelect?.avatar"
                :src="form.userSelect?.avatar"
                size="4"
                class="!w-[20px] !h-[20px] text-xs rounded-full"
              ></ElImage>
              <ElAvatar
                v-else
                :icon="UserFilled"
                size="4"
                class="!w-[20px] !h-[20px] !text-xs"
              ></ElAvatar>
            </Transition>
          </template>
          <template #default="{ item }">
            <div class="flex items-center gap-2">
              <ElAvatar :src="item.avatar" size="small"></ElAvatar>
              <div>
                {{ item.name }}
              </div>
            </div>
          </template>
        </ElAutocomplete>
      </ElFormItem>
      <ElFormItem label="选择订阅套餐" prop="configId">
        <ElSelect v-model="form.configId" placeholder="选择订阅套餐" clearable>
          <ElOption
            v-for="{ id, name } in select.configSubscriptionList"
            :key="id"
            :label="name"
            :value="id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="选择订阅生效时间" prop="email">
        <ElDatePicker
          v-model="form.orderTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-full"
          placeholder="选择订阅生效时间"
        ></ElDatePicker>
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
import { ElOption, ElSelect } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const formRef = ref()
const formInit = {
  userName: '',
  userSearchList: [],
  userSelect: {},
  configId: '',
  orderTime: ''
}
const form = ref(cloneDeep(formInit))
const rules = ref({
  userName: [{ required: true, message: '必填', trigger: 'change' }],
  configId: [{ required: true, message: '必填', trigger: 'change' }],
  orderTime: [{ required: true, message: '必填', trigger: 'change' }]
})

const select: any = ref({
  configSubscriptionList: []
})

const dialog = ref({
  visible: false,
  loading: false
})

const handleClose = () => {
  form.value = cloneDeep(formInit)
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
    const { configId, orderTime, userSelect } = unref(form)
    const { id: userId } = userSelect
    const params = {
      userId,
      configId,
      orderTime
    }
    const { success, data } = (await fetchService.post(
      '/sp/subscription/addSubscriptionOrder.do',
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

const handleSelectUser = (userSelect: Record<string, any>) => {
  form.value = {
    ...unref(form),
    userSelect
  }
}

const handleClearUser = () => {
  form.value = {
    ...unref(form),
    userSelect: {}
  }
}

const handleGetConfigSubscriptionList = async () => {
  const params = {
    status: 1
  }
  const { success, data } = (await fetchService.get(
    '/sp/subscription/selectSubscriptionConfigList.do',
    params
  )) as any
  if (success) {
    select.value = {
      ...unref(select),
      configSubscriptionList: data?.page ?? []
    }
  }
}
const handleGetUserSearchList = async (str: string, cb: (arg: any) => void) => {
  try {
    const params = {
      str
    }
    const { success, data } = (await fetchService.get(
      '/sp/user/userByPhoneNameEmail',
      params
    )) as any
    if (success) {
      form.value = {
        ...unref(form),
        userSearchList: data ?? []
      }
      cb(data ?? [])
    }
  } finally {
  }
}

onMounted(() => {
  handleGetConfigSubscriptionList()
})

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
