<template>
  <ClientOnly>
    <ElDialog
      v-model="visible"
      :title="props.propertyId ? '修改属性集' : '创建属性集'"
      width="386"
    >
      <ElForm v-model="formData">
        <ElFormItem label="属性集名称" prop="name">
          <ElInput v-model="formData.name" size="default"></ElInput>
        </ElFormItem>
        <ElFormItem label="属性集颜色" prop="color">
          <ElColorPicker v-model="formData.color"></ElColorPicker>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <ElButton @click="close" size="default">取消</ElButton>
          <ElButton type="primary" @click="save" size="default">保存</ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import { ElDialog, ElForm, ElColorPicker, ElFormItem } from 'element-plus'

interface Property {
  name: string
  color: string
}

const props = defineProps<{
  propertyId?: string
}>()
const isEdit = computed(() => {
  return !!props.propertyId
})
const visible = ref<boolean>(false)
const formData = ref<Property>({
  name: '',
  color: ''
})
const open = () => {
  visible.value = true
}

const resetForm = () => {
  formData.value.name = ''
  formData.value.color = ''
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

const save = async () => {
  emit('saveSuccess', formData.value)
}

defineExpose({ open, close })
</script>
<style lang="ssss" scoped></style>
