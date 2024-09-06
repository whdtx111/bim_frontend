<template>
  <ElAutoResizer>
    <template #default="{ height }">
      <ElTreeV2
        ref="treeRef"
        :data="treeData"
        node-key="id"
        class="!bg-transparent max-h-full pt-2"
        show-checkbox
        check-on-click-node
        :filter-method="handleFilterNode"
        :empty-text="'未搜索到匹配结果'"
        @check-change="handleCheckChange"
        :height = "height"
      >
        <template #default="scope">
          <div
            class="flex flex-row justify-between items-center"
          >
            <div class="w-[180px] truncate" :title="scope.node.label">
              {{ scope.node.label }}
            </div>
            <span
              v-if="scope.data.isRelation && scope.node.isLeaf"
              class="page-dialog-project-relation"
            >
                      已关联
                    </span>
          </div>
        </template>
      </ElTreeV2>
    </template>
  </ElAutoResizer>

</template>

<script lang="ts" setup>
  defineProps({
    treeData : {
      type : Array
    }
  })
  const emits = defineEmits(['check-change'])
  const treeRef = ref()

  const handleFilterNode = (query: string, node: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return query ? node.label.includes(query) : true
  }

  const handleCheckChange = (data :any) => {
    emits('check-change',data)
  }
  const getCheckedNodes = () => treeRef.value.getCheckedNodes()

  const setCheckedKeys = (data : any) => treeRef.value.setCheckedKeys(data)

  const setExpandedKeys = (data : any) => treeRef.value.setExpandedKeys(data)

  const filter = (value : any) => treeRef.value.filter(value)

  defineExpose({
    getCheckedNodes,
    setCheckedKeys,
    setExpandedKeys,
    filter
  })
</script>

<style scoped lang="scss">

</style>
