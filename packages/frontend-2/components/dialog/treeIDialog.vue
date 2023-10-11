<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="数据列表预筛选"
    width="850px"
    align-center
  >
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center">
        <div class="text-gray-800 font-bold text-lg">Enclosing Bubble</div>
        <div class="text-base ml-4">选择显示的元数据类型</div>
      </div>
      <ElButton type="primary" round>应用到列表</ElButton>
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
      @change="handleChange"
      @right-check-change="rightCheck"
      width="800px"
      class="treeDialog"
    >
      <template #left-footer></template>
      <template #right-footer>
        <el-button class="transfer-footer" size="small" @click="upFuc">
          上移动
        </el-button>
        <el-button class="transfer-footer" size="small" @click="downFuc">
          下移动
        </el-button>
      </template>
    </ElTransfer>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'

interface Option {
  key: number
  label: string
  disabled: boolean
}
const generateData = (): Option[] => {
  const data: Option[] = []
  for (let i = 1; i <= 15; i++) {
    data.push({
      key: i,
      label: `Option ${i}`,
      disabled: false
    })
  }
  return data
}
const data = ref(generateData())
const rightValue = ref([1])
const SelectValue = ref([1])
const selectArr = ref([1])
const centerDialogVisible = ref(false)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  { visible: false }
)

const getVisible = computed(() => {
  return props.visible
})
watch(
  () => props.visible,
  (newVal) => {
    console.log(newVal)

    centerDialogVisible.value = newVal
  }
)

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
) => {
  console.log(value, direction, movedKeys)
}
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
    let changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex - 1]))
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
    // this.$message({ message: '没有下移空间！', type: 'error' })
    ElMessage({
      message: '没有下移空间！',
      type: 'warning'
    })
  } else {
    let changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex + 1]))
    selectValue.splice(selectIndex + 1, 1)
    selectValue.splice(selectIndex, 0, changeItem)
  }
}
const rightCheck = (selectList: any, changeArr: any) => {
  // selectList 当前被选中的元素的 key 数组、changeArr选中状态发生变化的元素的 key 数组
  selectArr.value = JSON.parse(JSON.stringify(selectList))
}
</script>

<style scoped>
:deep() {
  .treeDialog {
    .el-transfer-panel {
      width: 300px;
    }
    .el-input__inner {
      box-shadow: none;
    }
  }
}
</style>
