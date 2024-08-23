<template>
  <div class="tree">
    <ElScrollbar>
      <ElTree
        ref="wbsTreeRef"
        :data="tree.data"
        node-key="wbsCode"
        class="pl-3 py-3 !bg-transparent h-[420px]"
        :default-expanded-keys="tree.defaultExpandKeys"
        :current-node-key = "tree.currentNodeKey"
        :props="tree.props"
        :empty-text="'未搜索到匹配结果'"
        highlight-current
        @current-change="handleNodeCurrentChange"
      />
    </ElScrollbar>
  </div>
</template>
<script lang="ts" setup>
import {listToTree} from '~/lib/core/helpers/tree'
import {useAppStore} from '~/lib/core/helpers/pinia'
import {cloneDeep} from 'lodash-es'

const wbsContext = useWbsContext().value;

const appStore = useAppStore()

const emits = defineEmits(['current-change'])
const wbsTreeRef = ref()
const tree = ref({
  data: [],
  defaultExpandKeys: [appStore.wbsGroupCode],
  currentNodeKey : '',
  props: {
    label: 'wbsName'
  },
  prevNodeData: {}
})
const handleGetWbsTree = async () => {
  const wbsTree  =  await appStore.getWbsTree()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  tree.value = {
    ...unref(tree),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    data: listToTree(wbsTree)
  }
}
const handleNodeCurrentChange = (data: any, node: any) => {
  if (node.isLeaf) {
    const {modelId: branchId, templateSelect: {id: tempId}} = appStore as any
    const {prevNodeData} = unref(tree)
    emits('current-change', {
      wbsCode: data.wbsCode,
      branchId,
      tempId
    }, cloneDeep(prevNodeData))
    nextTick(() => {
      tree.value = {
        ...unref(tree),
        prevNodeData: data
      }
    })
  }
}
const handleExpandTree = () => {
  const {wbsCode,partIsLeaf} = wbsContext
  if(wbsCode) {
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

<style lang="scss">
.tree {
  .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
    background-color: rgba(255, 255, 255, 1);
  }
}
</style>
