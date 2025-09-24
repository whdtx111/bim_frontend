<template>
  <ElDialog
    v-model="visible"
    :title="dialogify.title || '图纸布局查看'"
    :width="dialogify.width || '450px'"
    @close="handleClose"
  >
    <ElForm ref="formRef" label-width="100px">
      <ElTable
        ref="singleTableRef"
        :data="layouts"
        highlight-current-row
        style="width: 100%"
        height="220px"
        @current-change="handleCurrentChange"
      >
        <ElTableColumn type="index" width="50" />
        <ElTableColumn property="layout" label="Layout布局名称" width="180" />
      </ElTable>

      <ElFormItem style="margin-top: 20px; text-align: right">
        <ElButton type="success" @click="exportLayout">导出为新的图形</ElButton>
        <ElButton type="primary" @click="confirm">确定</ElButton>
        <ElButton @click="close">取消</ElButton>
      </ElFormItem>
    </ElForm>
  </ElDialog>
</template>

<script setup>
import { toRaw, ref, watch } from 'vue'
import { ElTable, ElMessage } from 'element-plus'

const currentRow = ref()
const singleTableRef = ref()
const visible = ref(false)

const handleCurrentChange = (val) => {
  currentRow.value = val
}

const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: () => ({
      width: '450px',
      title: '图纸布局查看'
    })
  },
  layouts: {
    type: Array,
    required: true,
    default: () => []
  },
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'cancel', 'update:modelValue'])

// 监听父组件的显示状态
watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
})

// 监听内部显示状态变化
watch(() => visible.value, (newVal) => {
  emit('update:modelValue', newVal)
})

const handleClose = () => {
  emit('cancel', null)
  visible.value = false
}

const close = () => {
  emit('cancel', null)
  visible.value = false
}

const exportLayout = () => {
  if (!currentRow.value) {
    ElMessage.warning('请先选择一个布局')
    return
  }
  const layoutIndex = props.layouts.findIndex((o) => o.layout === currentRow.value.layout)
  emit('confirm', {
    isExportLayout: true,
    layoutIndex
  })
  visible.value = false
}

const confirm = () => {
  if (!currentRow.value) {
    ElMessage.warning('请先选择一个布局')
    return
  }
  const layoutIndex = props.layouts.findIndex((o) => o.layout === currentRow.value.layout)
  emit('confirm', layoutIndex)
  visible.value = false
}

// 暴露方法给父组件
defineExpose({
  open: () => {
    visible.value = true
  },
  close: () => {
    visible.value = false
  }
})
</script>