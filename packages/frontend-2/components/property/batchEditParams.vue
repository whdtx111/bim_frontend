<template>
  <ElDialog v-model="visible" title="批量修改属性" width="400" append-to-body>
    <ElForm v-model="params">
      <ElFormItem label="选择参数类型" prop="key">
        <ElSelect size="default" v-model="params.key" placeholder="请选择" clearable>
          <ElOption
            v-for="{ key, name } in options"
            :key="key"
            :label="name"
            :value="key"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="批量定义参数" prop="value">
        <ElInput
          size="default"
          v-model="params.value"
          v-if="params.key == 'detail'"
        ></ElInput>
        <ElSelect
          size="default"
          v-model="params.value"
          placeholder="请选择"
          clearable
          v-else
        >
          <ElOption
            v-for="{ value, label } in select[params.key]"
            :key="value"
            :label="label"
            :value="value"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" type="primary" @click="save">保存</ElButton>
      </div>
    </template>
  </ElDialog>
</template>
<script lang="ts" setup>
import { ElDialog, ElSelect, ElInput, ElForm, ElFormItem, ElOption } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'

const visible = ref<boolean>(false)
const params = ref({
  key: '',
  value: ''
})

const options = [
  { name: '单位', key: 'units', type: 'select' },
  { name: '描述', key: 'detail', type: 'input' },
  { name: '数据类型', key: 'dataType', type: 'select' },
  { name: '专业分类', key: 'type', type: 'select' },
  { name: '参数类型', key: 'parameterType', type: 'select' },
  { name: '业务参数组', key: 'parameters', type: 'select' },
  { name: 'Revit参数组', key: 'revitParameters', type: 'select' }
]
const appStore = useAppStore()

const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})

const emit = defineEmits<{
  (e: 'saveSuccess', param: any): void
}>()

const save = () => {
  emit('saveSuccess', params)
}

const open = () => {
  visible.value = true
}

const resetForm = () => {
  params.value.key = ''
  params.value.value = ''
}

const close = () => {
  visible.value = false
  resetForm()
}

watch(
  () => params.value.key,
  (newV) => {
    params.value.value = ''
  }
)

defineExpose({ open, close })
</script>
<style lang="scss" scoped></style>
