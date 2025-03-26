<template>
  <ElDialog
    v-model="dialog.visible"
    title="创建配置"
    class="dialog"
    width="700"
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
      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="套餐名称" prop="name">
            <ElInput v-model="form.name" placeholder="输入套餐名称" clearable></ElInput>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="项目数量" prop="projectNum">
            <ElInputNumber
              v-model.number="form.projectNum"
              placeholder="输入项目数量,1-999"
              :precision="0"
              :max="999"
              class="!w-full"
            ></ElInputNumber>
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="单项目人员数量" prop="userNum">
            <ElInputNumber
              v-model.number="form.userNum"
              placeholder="输入项目数量,1-999"
              :precision="0"
              :max="999"
              class="!w-full"
            ></ElInputNumber>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="存储空间" prop="storage">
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
        </ElCol>
      </ElRow>

      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="使用期限(月)" prop="duration">
            <ElSelect
              v-model="form.duration"
              placeholder="选择时长"
              class="!w-full"
              clearable
            >
              <ElOption
                v-for="{ value, label } in select.duration"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElRow>
        <ElDivider />
      </ElRow>

      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="价格" prop="price">
            <ElInput v-model.number="form.price" placeholder="输入价格" clearable>
              <template #append>
                <span>元</span>
              </template>
            </ElInput>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="折扣" prop="discount">
            <ElInput
              v-model.number="form.discount"
              placeholder="输入数字，1-99，例如20即打八折"
              clearable
            >
              <template #append>
                <span>%</span>
              </template>
            </ElInput>
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElRow>
        <ElDivider />
      </ElRow>

      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="套餐简介" prop="introduction">
            <ElInput
              v-model="form.introduction"
              type="textarea"
              placeholder="输入套餐简介"
              :rows="4"
            ></ElInput>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="套餐描述" prop="description">
            <ElInput
              v-model="form.description"
              type="textarea"
              placeholder="输入套餐描述"
              :rows="4"
            ></ElInput>
          </ElFormItem>
        </ElCol>
      </ElRow>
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
import { cloneDeep } from 'lodash-es'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const formRef = ref()

const formInit = {
  name: '',
  projectNum: undefined,
  userNum: undefined,
  storage: undefined,
  storageUnit: 'G',
  duration: undefined,
  price: undefined,
  discount: undefined,
  introduction: '',
  description: ''
}
const form = ref(cloneDeep(formInit))

const select = ref({
  storageUnit: [
    { label: 'G', value: 'G' },
    { label: 'T', value: 'T' }
  ],
  duration: [
    { label: 1, value: 1 },
    { label: 12, value: 12 }
  ]
})

const rules = ref({
  name: [{ required: true, message: '必填', trigger: 'change' }],
  projectNum: [{ required: true, message: '必填', trigger: 'change' }],
  userNum: [{ required: true, message: '必填', trigger: 'change' }],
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
  ],
  duration: [
    {
      required: true,
      message: '必填',
      trigger: 'change'
    }
  ],
  price: [
    {
      required: false,
      type: 'number',
      message: '请输入数字'
    }
  ],
  discount: [
    {
      required: false,
      type: 'number',
      min: 1,
      max: 99,
      message: '请输入1到99之间的数字'
    }
  ]
})
const dialog = ref({
  visible: false,
  loading: false
})

const handleClose = () => {
  formRef.value.resetFields()
  form.value = cloneDeep(formInit)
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
  if (row) {
    form.value = {
      ...unref(form),
      ...row
    }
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
    const { success, msg } = (await fetchService.post(
      form.value?.id
        ? '/sp/subscription/updateSubscriptionConfig.do'
        : '/sp/subscription/addSubscriptionConfig.do',
      params
    )) as any
    if (success) {
      ElMessage.success(form.value?.id ? '修改成功' : '新增成功')
      emits('success')
      handleClose()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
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
