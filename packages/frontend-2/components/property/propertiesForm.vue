<template>
  <ClientOnly>
    <ElDialog
      v-model="visible"
      :title="props.propertyId ? '修改属性集' : '创建属性集'"
      width="386"
    >
      <ElForm :model="formData" ref="form" :rules="rules">
        <ElFormItem label="属性集名称" prop="tag">
          <ElInput v-model="formData.tag" size="default" style="width: 200px"></ElInput>
        </ElFormItem>
        <ElFormItem label="属性集颜色" prop="tagColor">
          <div class="color-picker" style="width: 200px">
            <ElColorPicker v-model="formData.tagColor" size="default"></ElColorPicker>
          </div>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <ElButton @click="close" size="default">取消</ElButton>
          <ElButton type="primary" @click="save(form)" size="default">保存</ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import { ElDialog, ElForm, ElColorPicker, ElFormItem, FormRules } from 'element-plus'
import '~/assets/css/common.scss'

interface Property {
  tag: string
  tagColor: string
}

const form = ref()
const props = defineProps<{
  propertyId?: string
}>()
const isEdit = computed(() => {
  return !!props.propertyId
})
const visible = ref<boolean>(false)
const formData = ref<Property>({
  tag: '',
  tagColor: ''
})
const open = () => {
  visible.value = true
}

const rules = reactive<FormRules<Property>>({
  tag: [
    {
      required: true,
      message: '请输入属性集名称',
      validator(rule, value, callback, source, options) {
        if (formData.value.tag.trim().length > 1) {
          callback()
        } else {
          callback(new Error('请输入属性集名称'))
        }
      }
    }
  ],
  tagColor: [
    {
      required: true,
      message: '请选择属性集颜色',
      validator(rule, value, callback, source, options) {
        if (formData.value.tagColor.trim().length > 1) {
          callback()
        } else {
          callback(new Error('请选择属性集颜色'))
        }
      }
    }
  ]
})

const resetForm = () => {
  formData.value.tag = ''
  formData.value.tagColor = ''
}

const close = () => {
  visible.value = false
  resetForm()
}

const loadFormData = () => {}

watch(
  () => props.propertyId,
  (newVal) => {
    resetForm()
    if (newVal) {
      loadFormData()
    }
  }
)

const emit = defineEmits<{
  (e: 'saveSuccess', param: any): void
}>()

const save = async (form) => {
  form.validate(() => {
    emit('saveSuccess', formData.value)
  })
}

defineExpose({ open, close })
</script>
<style lang="ssss" scoped></style>
