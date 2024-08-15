<template>
  <div class="tree">
    <ElScrollbar>
      <ElTree
        ref="rightTree"
        :data="tree.data"
        node-key="id"
        class="pl-3 py-3 !bg-transparent h-[420px]"
        :default-expanded-keys="[0]"
        :props="tree.props"
        :empty-text="'未搜索到匹配结果'"
        highlight-current
        @current-change="handleNodeCurrentChange"
      />
    </ElScrollbar>
  </div>
</template>
<script lang="ts" setup>
import {listToTreeWith} from '~/lib/core/helpers/tree'
import {useAppStore} from '~/lib/core/helpers/pinia'
import {cloneDeep} from 'lodash-es'
const appStore = useAppStore()
const emit = defineEmits(['current-change'])
const tree = ref({
  data: [],
  props: {
    label: 'wbsName'
  },
  prevNodeData : {}
})
const handleGetWbsTree = async () => {
  const wbsTree = await appStore.getAllElementWbsHandle()
  tree.value = {
    ...unref(tree),
    data: listToTreeWith(wbsTree)
  }
}
const handleNodeCurrentChange = (data : any, node : any) => {
  if (node.isLeaf) {
    const {modelId :branchId ,templateSelect : {id : tempId}} = appStore as any
    const {prevNodeData} = unref(tree)
    emit('current-change', {
      wbsCode: data.wbsCode,
      branchId,
      tempId
    },cloneDeep(prevNodeData))
    nextTick(()=>{
      tree.value = {
        ...unref(tree),
        prevNodeData : data
      }
    })
  }
}
onMounted(() => {
  handleGetWbsTree()
})
</script>

<style lang="scss">
.tree {
  .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
    background-color: rgba(255, 255, 255, 1);
  }
}
</style>
