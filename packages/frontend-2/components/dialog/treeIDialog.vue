<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="数据列表预筛选"
    width="850px"
    align-center
    @close="closeDialog"
    @open="getList"
  >
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center">
        <div class="text-gray-800 font-bold text-lg">Enclosing Bubble</div>
        <div class="text-base ml-4">选择显示的元数据类型</div>
      </div>
      <ElButton type="primary" round @click="confirm">应用到列表</ElButton>
    </div>
    <ElTransfer
      v-model="SelectValue"
      style="text-align: left; display: inline-block"
      filterable
      target-order="push"
      :render-content="renderFunc"
      :titles="['所有属性：', '预选属性：']"
      :button-texts="['删除', '添加']"
      :format="{
        noChecked: '${total}',
        hasChecked: '${checked}/${total}'
      }"
      :data="data"
      width="800px"
      class="treeDialog"
      @change="handleChange"
      @right-check-change="rightCheck"
    >
      <template #left-footer></template>
      <template #right-footer>
        <el-button class="transfer-footer" size="small" @click="upFuc">
          <el-icon><Top /></el-icon>
          上移动
        </el-button>
        <el-button class="transfer-footer" size="small" @click="downFuc">
          <el-icon><Bottom /></el-icon>
          下移动
        </el-button>
      </template>
    </ElTransfer>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'
import {
  DataNode,
  ExplorerNode,
  SpeckleObject,
  SpeckleReference
} from '~~/lib/common/helpers/sceneExplorer'
import { getObjParameterList } from '~~/lib/auth/services/model'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import type { CheckboxValueType, Column } from 'element-plus'

const { modelsAndVersionIds } = useInjectedViewerLoadedResources()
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
const data = ref([])
const SelectValue = ref([])
const selectArr = ref([])
const headerList = ref()
const tableData = useModelTableData().value

const props = withDefaults(
  defineProps<{
    visible: boolean
    treeItem: ExplorerNode
    resourceID: string
    category: string
  }>(),
  { visible: false, treeItem: undefined }
)

const { category } = toRefs(props)

const getVisible = computed({
  get: () => props.visible,
  set: (newVal) => emit('update:visible', newVal)
})

const renderFunc = (
  h: (type: string, props: VNodeProps | null, children?: string) => VNode,
  option: Option
) => {
  return h('span', null, option.label)
}
const handleChange = (
  value: number | string,
  direction: 'left' | 'right',
  movedKeys: string[] | number[]
) => {}
const upFuc = () => {
  let selectIndex = 0
  const selectValue = SelectValue.value
  if (selectArr && selectArr.value.length > 1) {
    ElMessage({
      message: '只能选择移动一项',
      type: 'warning'
    })
    return
  }
  selectValue.forEach((item, index) => {
    if (item === selectArr.value[0]) {
      selectIndex = index
    }
  })
  if (selectIndex === 0) {
    ElMessage({
      message: '没有上移空间！',
      type: 'warning'
    })
  } else {
    const changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex - 1]))
    selectValue.splice(selectIndex - 1, 1)
    selectValue.splice(selectIndex, 0, changeItem)
  }
}
const downFuc = () => {
  let selectIndex = 0
  const selectValue = SelectValue.value
  if (selectArr && selectArr.value.length > 1) {
    ElMessage({
      message: '只能选择移动一项',
      type: 'warning'
    })
    return
  }
  SelectValue.value.forEach((item, index) => {
    if (item === selectArr.value[0]) {
      selectIndex = index
    }
  })
  if (selectIndex === selectValue.length - 1) {
    ElMessage({
      message: '没有下移空间！',
      type: 'warning'
    })
  } else {
    const changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex + 1]))
    selectValue.splice(selectIndex + 1, 1)
    selectValue.splice(selectIndex, 0, changeItem)
  }
}
const rightCheck = (selectList: any, changeArr: any) => {
  // selectList 当前被选中的元素的 key 数组、changeArr选中状态发生变化的元素的 key 数组
  selectArr.value = JSON.parse(JSON.stringify(selectList))
}

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
}
// 点击启用
const confirm = () => {
  if (SelectValue.value.length === 0) {
    ElMessage({
      message: '请选择预选表头后提交!',
      type: 'warning'
    })
    return
  }
  const headerVOList = tableData.tableHadel
  const selectValue = SelectValue.value
  // 过滤后的表头
  const filterHeader = headerVOList.filter((item: { name: string; value: string }) => {
    return selectValue.includes(item.value)
  })
  tableData.filterHeader = filterHeader
  closeDialog()
}

watch(category, (val) => {
  if (val) {
    getList()
  }
})

const getList = async () => {
  // const versionId = modelsAndVersionIds.value[0].versionId
  // 临时使用
  // const versionId = '9dfe38f5a5'
  if (props.resourceID && props.category) {
    const { headerVOList, parameterData } = await getObjParameterList({
      resourceId: props.resourceID,
      category: props.category
    })
    // const { headerVOList, parameterData } = gpcData.data
    tableData.tableHadel = headerVOList
    tableData.tableList = parameterData
    data.value = headerVOList.map((item: any) => {
      return {
        key: item.value,
        label: item.name
      }
    })
  }
}

// onMounted(async () => {
//   getList()
// })
</script>

<style scoped>
.treeDialog {
  :deep() {
    .el-transfer-panel {
      width: 300px;
    }
    .el-input__inner {
      box-shadow: none;
    }
  }
}
</style>
