<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="数据分类成组"
    width="850px"
    align-center
    @close="closeDialog"
    @open="getList"
  >
    <el-form ref="formRef" :model="formData" label-width="120px">
      <el-form-item label="选择目标分组：">
        <el-select
          v-model="value"
          filterable
          placeholder="Select"
          no-match-text="暂无数据"
        >
          <el-option
            v-for="item in filterHeader"
            :key="item.value"
            :label="item.name"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="分组类型">
        <el-select
          v-model="value"
          filterable
          placeholder="Select"
          no-match-text="暂无数据"
        >
          <el-option key="1" label="按长度分组" value="1" />
          <el-option key="2" label="按相同类型分组" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="分组长度">
        <el-input-number v-model="formData.keyword" :min="1" :max="10" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="closeDialog">确定</el-button>
      </div>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const formRef = ref<FormInstance>()
let formData = ref([]) as any

const route = useRoute()
const projectId = computed(() => route.params.id as string)
const modelId = computed(() => route.params.modelId as string)
const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
}>()

interface Option {
  key: number
  label: string
}
import { ref } from 'vue'

const value = ref('')
const options = [
  {
    value: 'Option1',
    label: 'Option1'
  },
  {
    value: 'Option2',
    label: 'Option2'
  },
  {
    value: 'Option3',
    label: 'Option3'
  },
  {
    value: 'Option4',
    label: 'Option4'
  },
  {
    value: 'Option5',
    label: 'Option5'
  }
]
const SelectValue = ref([])
const tableData = useModelTableData().value

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  { visible: false }
)

const filterHeader = computed(() => {
  return tableData.filterHeader || []
})

const getVisible = computed({
  get: () => props.visible,
  set: (newVal) => emit('update:visible', newVal)
})

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
}
// 点击启用
const confirm = () => {
  closeDialog()
}

const getList = async () => {}
</script>

<style scoped>
@import '~~/assets/css/public.css';
.treeDialog {
  :deep() {
    .el-transfer-panel {
      width: 300px;
    }
  }
}
</style>
