<template>
  <div class="category-tree">
    <section class="title">多子表结构</section>
    <section class="tree">
      <ElScrollbar v-if="!isEmpty(customTable.sheets)">
        <ElTree
          ref="treeRef"
          node-key="name"
          :data="customTable.sheets"
          :props="tree.props"
          highlight-current
          default-expand-all
          :expand-on-click-node="false"
          @node-click="handleNodeClick"
        >
          <template #default="{ node }">
            <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
              <span class="flex-1 flex items-center gap-1 truncate pr-3">
                <svg v-if="node.isLeaf" class="icon svg-icon" aria-hidden="true">
                  <use xlink:href="#icon-biaoge"></use>
                </svg>
                <span>{{ node.label }}</span>
              </span>
            </div>
          </template>
        </ElTree>
      </ElScrollbar>
      <ElEmpty v-else description="还没有数据">
        <template #image>
          <img src="~~/assets/images/empty-box.png" alt="" class="!w-[120px]" />
        </template>
      </ElEmpty>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, isEmpty } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const { customTable, bomTable, currentTableData } = storeToRefs(dataTemplateMixStore)

const treeRef = ref()
const tree = ref({
  props: {
    label: 'name',
    children: 'sheets'
  }
})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => customTable.value.sheetName,
  (sheetName) => {
    if (sheetName) {
      nextTick(() => {
        treeRef.value?.setCurrentKey(sheetName)
      })
    }
  },
  {
    immediate: true
  }
)

const handleNodeClick = ({ data, name }: any) => {
  try {
    bomTable.value = {
      ...unref(bomTable),
      loading: true
    }
    customTable.value = {
      ...unref(customTable),
      columns: data,
      sheetName: name
    }
    nextTick(() => {
      customTable.value = {
        ...unref(customTable),
        dataClone: cloneDeep(currentTableData.value)
      }
    })
  } finally {
    bomTable.value = {
      ...unref(bomTable),
      loading: false
    }
  }
}
</script>

<style scoped lang="scss">
.category-tree {
  height: 100%;
  .title {
    height: 40px;
    display: flex;
    align-items: center;
    font-weight: 500;
    font-size: 16px;
    color: #344054;
    border-bottom: 1px solid #d0d5dd;
    padding: 0 16px;
  }
  .tree {
    height: calc(100% - 40px);
    padding: 12px;
    .node-item {
      color: #101828;
      font-weight: 600;
      font-size: 14px;
      &.is-leaf {
        font-weight: 500;
      }
    }
    :deep .el-empty {
      &__image {
        display: flex;
        justify-content: center;
      }
      &__description {
        margin-top: 0;
      }
    }
  }
}
</style>
