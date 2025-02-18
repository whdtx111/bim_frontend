<template>
  <div class="tree wbs-tree">
    <ElScrollbar>
      <ElTree
        ref="wbsTreeRef"
        :data="tree.data"
        node-key="wbsCode"
        class="pl-3 py-3 !bg-transparent h-[420px]"
        :default-expanded-keys="tree.defaultExpandKeys"
        :current-node-key="tree.currentNodeKey"
        :props="tree.props"
        :empty-text="'未搜索到匹配结果'"
        highlight-current
        show-checkbox
        @current-change="handleNodeCurrentChange"
        @check="handleNodeCheckDebounce"
      />
    </ElScrollbar>
  </div>
</template>
<script lang="ts" setup>
import { findNodeAll, listToTree, treeMap } from '~/lib/core/helpers/tree'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { cloneDeep, debounce } from 'lodash-es'

const wbsContext = useWbsContext().value

const appStore = useAppStore()

const emits = defineEmits(['current-change', 'check-change'])

const handleNodeCheckDebounce = debounce(
  (data, check) => handleNodeCheck(data, check),
  800
)
const wbsTreeRef = ref()
const tree = ref({
  data: [],
  defaultExpandKeys: [appStore.wbsGroupCode],
  currentNodeKey: '',
  props: {
    label: 'wbsName',
    disabled: 'disabled'
  },
  prevNodeData: {}
})

const notLastTreeItems = computed(() => {
  const { data } = unref(tree)
  return findNodeAll(data, (treeItem) => {
    return !treeItem?.hasOwnProperty('elementId') && treeItem.children?.length > 0
  })
})
const handleGetWbsTree = async () => {
  const wbsTree = await appStore.getWbsTree()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  tree.value = {
    ...unref(tree),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    data: treeMap(listToTree(wbsTree), {
      conversion: (treeItem: any) => {
        const isLastSecondsLevel = treeItem?.children.some((item: any) => {
          return item.hasOwnProperty('elementId') || item.children.length === 0
        })
        const isLastLevel =
          !treeItem.hasOwnProperty('children') || treeItem.children.length === 0
        if (isLastSecondsLevel || isLastLevel) {
          treeItem.disabled = false
        } else {
          treeItem.disabled = true
        }
        return treeItem
      }
    })
  }
}
const handleNodeCheck = (data, check) => {
  const {
    modelId: branchId,
    templateSelect: { id: tempId }
  } = appStore as any
  debugger
  const lastSecondTreeItemsWbsCodes = notLastTreeItems.value.map(
    (item: any) => item.wbsCode
  )
  const wbsCodes = check.checkedKeys.filter(
    (checkedWbsCode: string) => !lastSecondTreeItemsWbsCodes.includes(checkedWbsCode)
  )
  emits('check-change', {
    wbsCodes,
    branchId,
    tempId
  })
}
const handleNodeCurrentChange = (data: any, node: any) => {
  if (node.isLeaf) {
    const {
      modelId: branchId,
      templateSelect: { id: tempId }
    } = appStore as any
    const { prevNodeData } = unref(tree)
    emits(
      'current-change',
      {
        wbsCode: data.wbsCode,
        branchId,
        tempId
      },
      cloneDeep(prevNodeData)
    )
    nextTick(() => {
      tree.value = {
        ...unref(tree),
        prevNodeData: data
      }
    })
  }
}
const handleExpandTree = () => {
  const { wbsCode, partIsLeaf } = wbsContext
  if (wbsCode) {
    if (partIsLeaf) {
      tree.value = {
        ...unref(tree),
        currentNodeKey: wbsCode,
        defaultExpandKeys: [wbsCode]
      }
    } else {
      //展开该wbsCode
      tree.value = {
        ...unref(tree),
        defaultExpandKeys: [wbsCode]
      }
    }
  }
}
onMounted(() => {
  handleGetWbsTree()
  handleExpandTree()
})
</script>

<style lang="scss" scoped>
.tree {
  &.wbs-tree {
    :deep .el-checkbox.is-disabled {
      display: none;
    }
  }
  .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
    background-color: rgba(255, 255, 255, 1);
  }
}
</style>
