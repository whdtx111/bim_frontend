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
        <div class="text-gray-800 font-bold text-lg">{{ treeItem.data.name }}</div>
        <div class="text-base ml-4">选择要加载的属性</div>
      </div>
      <ElButton type="primary" round @click="confirm">应用到列表</ElButton>
    </div>
    <ElTransfer
      v-model="SelectValue"
      v-loading="loading"
      style="text-align: left; display: inline-block"
      filterable
      target-order="push"
      :render-content="renderFunc"
      :titles="['所有属性：', '预选属性：']"
      :button-texts="['删除', '添加']"
      :right-default-checked="getRghtDefault"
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
        <ElButton class="transfer-footer" size="small" @click="upFuc">
          <ElIcon><Top /></ElIcon>
          上移动
        </ElButton>
        <ElButton class="transfer-footer" size="small" @click="downFuc">
          <ElIcon><Bottom /></ElIcon>
          下移动
        </ElButton>
      </template>
    </ElTransfer>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'
import { TtreeItem } from '~~/lib/common/helpers/sceneExplorer'
import {
  getObjParameterList,
  getObjParameterListWithBff
} from '~~/lib/auth/services/model'

const route = useRoute()
const tourStage = useTourStageState()
const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
}>()
const projectId = computed(() => route.params.id as string)

interface Option {
  key: number
  label: string
}
const data = ref([])
const SelectValue = ref([]) as Ref<any[]>
const selectArr = ref([])
const headerList = ref()
const tableData = useModelTableData().value
const loading = ref(false)
const getRghtDefault = ref([]) as Ref<any[]>

const props = withDefaults(
  defineProps<{
    visible: boolean
    treeItem: TtreeItem
    resourceID: string
    category: string
  }>(),
  { visible: false, treeItem: undefined }
)

const { category, treeItem } = toRefs(props)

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
  loading.value = false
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
  loading.value = true
  const headerVOList = tableData.tableHadel
  const selectValue = SelectValue.value
  // 过滤后的表头
  const filterHeader = selectValue.map((item: any) => {
    return headerVOList.find((item1: any) => item1.value === item)
  })
  tableData.filterHeader = filterHeader
  tourStage.value.isShowTable = true
  closeDialog()
}

watch(category, (val) => {
  if (val) {
    getList()
  }
})

const getList = async () => {
  loading.value = true
  SelectValue.value = []
  selectArr.value = []
  if (props.resourceID && props.category) {
    const { headerVOList, parameterData } = await getObjParameterListWithBff({
      resourceId: props.resourceID,
      category: props.category,
      streamId: projectId.value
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
    SelectValue.value = ['family', 'type']
  }

  loading.value = false
}

// onMounted(async () => {
//   getList()
// })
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
