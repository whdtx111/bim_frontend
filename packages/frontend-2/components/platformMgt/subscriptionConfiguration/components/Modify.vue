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
      <ElRow :gutter="32">
        <ElCol :span="12">
          <ElFormItem label="套餐名称" prop="projectName">
            <ElInput
              v-model="form.projectName"
              placeholder="输入套餐名称"
              clearable
            ></ElInput>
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
          <ElFormItem label="单项目人员数量" prop="projectPersonNum">
            <ElInputNumber
              v-model.number="form.projectPersonNum"
              placeholder="输入项目数量,1-999"
              :precision="0"
              :max="999"
              class="!w-full"
            ></ElInputNumber>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="存储空间" prop="storeSpaceNum">
            <ElInput
              v-model.number="form.storeSpaceNum"
              placeholder="输入数量,1-999"
              class="!w-full"
              clearable
            >
              <template #append>
                <ElSelect v-model="form.storeSpaceUnit" class="!w-[80px]">
                  <ElOption
                    v-for="{ value, label } in select.storeSpaceUnit"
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
          <ElFormItem label="使用期限" prop="serviceLife">
            <ElInput
              v-model.number="form.serviceLife"
              placeholder="输入时长,1-999"
              class="!w-full"
              clearable
            >
              <template #append>
                <span>月</span>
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
              v-model="form.discount"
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
import { ElOption } from 'element-plus'

const fetchService = new FetchService()
const emits = defineEmits(['success'])

const formRef = ref()

const form = ref({
  projectName: '',
  projectNum: null,
  projectPersonNum: null,
  storeSpaceNum: null,
  storeSpaceUnit: 'G',
  serviceLife: null,
  price: null,
  discount: null
})

const select = ref({
  storeSpaceUnit: [
    { label: 'G', value: 'G' },
    { label: 'T', value: 'T' }
  ]
})

const rules = ref({
  projectName: [{ required: true, message: '必填', trigger: 'change' }],
  projectNum: [{ required: true, message: '必填', trigger: 'change' }],
  projectPersonNum: [{ required: true, message: '必填', trigger: 'change' }],
  storeSpaceNum: [
    {
      type: 'number',
      required: true,
      min: 1,
      max: 999,
      message: '请输入1到999之间的数字'
    },
    {
      validator: (rule, value, callback) => {
        if (Number.isInteger(value)) {
          callback()
        } else {
          callback(new Error('请输入整数'))
        }
      }
    }
  ],
  serviceLife: [
    {
      type: 'number',
      required: true,
      min: 1,
      max: 999,
      transform: (value) => Number(value),
      message: '请输入1到999之间的数字'
    },
    {
      validator: (rule, value, callback) => {
        if (Number.isInteger(value)) {
          callback()
        } else {
          callback(new Error('请输入整数'))
        }
      }
    }
  ],
  price: [
    {
      type: 'number',
      message: '请输入数字'
    }
  ],
  discount: [
    {
      type: 'number',
      min: 1,
      max: 99,
      transform: (value) => Number(value),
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
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = (row) => {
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
