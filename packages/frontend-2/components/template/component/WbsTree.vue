<template>
    <div class = "tree">
      <ElScrollbar>
        <ElTree
          ref="rightTree"
          :data="tree.data"
          node-key="id"
          class="pl-3 py-3 !bg-transparent max-h-full"
          :default-expanded-keys="[0]"
          :props = "tree.props"
          :empty-text="'未搜索到匹配结果'"
          highlight-current
        />
      </ElScrollbar>
    </div>
</template>
<script lang="ts" setup>
  import { listToTreeWith } from '~/lib/core/helpers/tree'
  import { useAppStore } from '~/lib/core/helpers/pinia'
  const store = useAppStore()
  const tree = ref({
    data : [],
    props : {
      label : 'wbsName'
    }
  })
  const handleGetWbsTree = async () => {
    const wbsTree =  await store.getAllElementWbsHandle()
    tree.value = {
      ...unref(tree),
      data : listToTreeWith(wbsTree)
    }
  }
  onMounted(()=>{
    handleGetWbsTree()
  })
</script>

<style lang = "scss">
  .tree{
    .el-tree--highlight-current .el-tree-node.is-current>.el-tree-node__content{
      background-color: rgba(255, 255, 255, 1);
    }
  }
</style>
