<template>
  <ClientOnly>
    <ElDialog
      v-model="visible"
      width="860"
      title="字典映射Category"
      class="dialog mapping-dialog"
    >
      <div class="area">
        <div class="tree">
          <h3>EBS字典</h3>
          <ElInput
            v-model="treeKeyword"
            size="default"
            placeholder="搜索名称"
          ></ElInput>
          <ElTree
            :current-node-key="currentKey"
            :data="dicData"
            @node-click="nodeClick"
            highlight-current
            :props="defaultProps"
            :filter-node-method="filterNode"
            ref="treeRef"
            size="default"
          ></ElTree>
        </div>
        <div class="operation">
          <ElButton @click="relate" type="primary" size="default">绑定</ElButton>
          <ElButton @click="unRelate" type="danger" size="default">解绑</ElButton>
        </div>
        <div class="list">
          <h3>选择Category分类</h3>
          <ElInput
            size="default"
            v-model="categoryKeyword"
            placeholder="搜索名称"
          ></ElInput>
          <ElCheckboxGroup v-model="selectedList" :disabled="disabled">
            <ElCheckbox
              v-for="category in shownCategoryList"
              size="default"
              :value="category.nameCh"
              :label="category.nameCh"
            ></ElCheckbox>
          </ElCheckboxGroup>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import {
  ElDialog,
  ElTree,
  ElButton,
  ElCheckboxGroup,
  ElCheckbox,
  ElMessage
} from 'element-plus'
import {
  getEbsRules,
  getWbsRules,
  getCatorogyList,
  relateEbsCategory,
  relateWbsCategory,
  unRelateEbsCategory,
  unRelateWbsCategory,
  getEbsRuleCategoryByRuleId,
  getWbsRuleCategoryByRuleId
} from '~~/lib/auth/services/ebs'
import type { EbsItem, Category } from '~~/lib/auth/services/ebs'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { TreeNodeData } from 'element-plus/es/components/tree/src/tree.type'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import '~/assets/css/common.scss'

const treeRef = ref<InstanceType<typeof ElTree>>()
interface Tree {
  [key: string]: any
}
const props = defineProps<{
  dictId: string
  type: 'wbs' | 'ebs'
}>()

const isEbs = computed(() => {
  return props.type === 'ebs'
})

const visible = ref<boolean>(false)
const disabled = ref<boolean>(true)
const dicData = ref<any[]>([])
const treeKeyword = ref<string>('')
const categoryKeyword = ref<string>('')
const categoryList = ref<Array<Category>>([])
const currentKey = ref<string>('')
const selectedList = ref<Array<string>>([])
const defaultProps = computed(() => {
  return {
    children: 'children',
    label: isEbs.value ? 'ebsName' : 'wbsName'
  }
})
const nodeClick = async (nodeData: TreeNodeData, node: Node) => {
  const flag = (nodeData.children || []).length === 0
  disabled.value = !flag

  currentKey.value = flag ? nodeData.id : ''
  if (flag) {
    const ruleDetail = isEbs.value
      ? await getEbsRuleCategoryByRuleId(nodeData.id)
      : await getWbsRuleCategoryByRuleId(nodeData.id)
    selectedList.value = ruleDetail ? ruleDetail.category || [] : []
  } else {
    selectedList.value = []
  }
}

const loadNodeMapping = (nodeData: TreeNodeData, node: Node) => {}
const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  const keyName = isEbs.value ? 'ebsName' : 'wbsName'

  return data[keyName].includes(value)
}
const loadRuleMapping = async () => {
  var data
  if (isEbs.value) {
    data = await getEbsRules(props.dictId)
  } else {
    data = await getWbsRules(props.dictId)
  }
  const treeData = listToTree(data)
  dicData.value = treeData
}
watch(
  () => visible.value,
  (newVal) => {
    if (newVal && props.dictId) {
      loadRuleMapping()
    }
  }
)

watch(treeKeyword, (val) => {
  treeRef.value?.filter(val)
})

const shownCategoryList = computed(() => {
  return categoryList.value.filter((item) =>
    item.nameCh.includes(categoryKeyword.value)
  )
})

const open = () => {
  visible.value = true
}

const relate = async () => {
  const nodeId = currentKey.value
  const params = {
    id: nodeId,
    categories: selectedList.value
  }
  const res = isEbs.value
    ? await relateEbsCategory(params)
    : await relateWbsCategory(params)
  if (res) {
    ElMessage({
      message: '绑定成功',
      type: 'success'
    })
  }
}

const unRelate = async () => {
  const nodeId = currentKey.value
  const params = {
    id: nodeId,
    categories: selectedList.value
  }
  const res = isEbs.value
    ? await unRelateEbsCategory(params)
    : await unRelateWbsCategory(params)
  if (res) {
    ElMessage({
      message: '解绑成功',
      type: 'success'
    })
    // loadRuleMapping()
    const ruleDetail = isEbs.value
      ? await getEbsRuleCategoryByRuleId(nodeId)
      : await getWbsRuleCategoryByRuleId(nodeId)
    selectedList.value = ruleDetail ? ruleDetail.category || [] : []
  }
}

onMounted(async () => {
  const data = await getCatorogyList()
  categoryList.value = data
})

defineExpose({ open })
</script>
<style lang="scss" scoped>
.dialog {
  height: 70vh;
  overflow-y: auto;
}
.area {
  display: flex;

  h3 {
    font-size: 14px;
    font-weight: 500;
    line-height: 24px;
  }

  .el-input {
    margin: 8px 0;
  }

  .tree {
    width: 340px;
    overflow: auto;
    height: calc(70vh - 52px);
  }

  .operation {
    display: flex;
    flex-direction: column;
    width: 120px;
    height: calc(70vh - 52px);
    align-items: center;
    justify-content: center;

    .el-button + .el-button {
      margin: 12px 0 0 0;
    }
  }

  .list {
    width: 340px;
    overflow: auto;
    height: calc(70vh - 52px);
    .el-checkbox-group {
      display: flex;
      flex-direction: column;
    }
  }
}
</style>
