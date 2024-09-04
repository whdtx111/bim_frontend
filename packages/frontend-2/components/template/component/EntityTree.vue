<template>
  <ElTree
    ref="treeRef"
    :data="treeData"
    node-key="wbsCode"
    class = "!bg-transparent w-full"
    :filter-node-method="filterRightNode"
    :default-expanded-keys="[checkedLeaf || store.wbsGroupCode]"
    :empty-text="'未搜索到匹配结果'"
  >
    <template #default="scope">
      <template v-if="scope.node.isLeaf">
        <ElRadio
          :label="scope.data.wbsName"
          :value="scope.data.wbsCode"
        />
        <div v-if="scope.data.elementId?.length">
          <ElTooltip placement="right" effect="light" trigger="click">
            <template #content>
              <ElScrollbar class="max-h-[500px]">
                <div
                  v-for="(item, index) in scope.data.elementId"
                  :key="item.id"
                  class="bg-slate-200 px-3 py-1 my-1 rounded flex items-center"
                >
                  <span>{{ item }}</span>
                  <i
                    class="iconfont icon-guanbi pl-1 cursor-pointer hover:text-primary"
                    @click="handleRemoveBinding(scope.data, index)"
                  ></i>
                </div>
              </ElScrollbar>
            </template>
            <span
              class="inline-block rounded-full bg-slate-200 w-5 h-5 text-center hover:bg-blue-500 hover:text-white cursor-pointer"
            >
                              {{ scope.data.elementId?.length }}
                            </span>
          </ElTooltip>
        </div>
      </template>
      <template v-else>
        <div class="truncate">
          {{ scope.data.wbsName }}
        </div>
      </template>
    </template>
  </ElTree>
</template>

<script lang="ts" setup>
defineProps({
  treeData : {
    type : Array
  }
})
const emits = defineEmits(['check-change'])
const treeRef = ref()
</script>

<style scoped lang="scss">

</style>
