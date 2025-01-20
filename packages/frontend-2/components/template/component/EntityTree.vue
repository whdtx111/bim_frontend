<template>
  <ElTree
    ref="treeRef"
    :data="treeData"
    node-key="wbsCode"
    class="!bg-transparent w-full pt-2"
    :filter-node-method="filterNode"
    :default-expanded-keys="[checkedLeaf || appStore.wbsGroupCode]"
    :empty-text="'未搜索到匹配结果'"
    v-bind="$attrs"
  >
    <template #default="scope">
      <template v-if="scope.node.isLeaf">
        <ElRadio :label="scope.data.wbsName" :value="scope.data.wbsCode" />
        <div v-if="scope.data.elementId?.length">
          <ElTooltip placement="right" effect="light" trigger="click">
            <template #content>
              <ElScrollbar>
                <section class="max-h-[360px]">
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
                </section>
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
import { useAppStore } from '~/lib/core/helpers/pinia'
import { FetchService } from '~~/lib/server/fetch/service'

const emits = defineEmits(['refreshComponentTree'])
const fetchService = new FetchService()
const appStore = useAppStore()

defineProps({
  treeData: {
    type: Array
  },
  checkedLeaf: {
    type: String
  }
})

const treeRef = ref()

const filterNode = (query: string, node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return query ? node.wbsName.includes(query) : true
}

const getAllNodes = () => treeRef.value.store._getAllNodes()

const setCurrentKey = (data: any) => treeRef.value.setCurrentKey(data)

const filter = (value: any) => treeRef.value.filter(value)

const handleRemoveBinding = (item: any, index: any) => {
  const elementId = [...item.elementId]
  // elementId.splice(index, 1)

  const data = {
    wbsCode: item.wbsCode,
    branchId: appStore.modelId,
    tempId: appStore.templateId,
    elementId: elementId[index]
  }

  fetchService.bodyPost('/sp/library/unlinkElementWbs.do', data).then((res: any) => {
    if (res.code === 200) {
      item.elementId.splice(index, 1)
      emits('refreshComponentTree')
      ElMessage({
        type: 'success',
        message: '解绑成功'
      })
    }
  })
}

defineExpose({
  getAllNodes,
  setCurrentKey,
  filter
})
</script>

<style scoped lang="scss">
.el-radio__label {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
}
</style>
