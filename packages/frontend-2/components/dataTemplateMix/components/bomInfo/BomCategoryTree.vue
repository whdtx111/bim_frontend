<template>
  <div class="category-tree">
    <section class="title">{{ treeTitle }}</section>
    <section class="tree">
      <ElScrollbar v-if="!isEmpty(tree.data)">
        <ElTree
          node-key="id"
          :data="tree.data"
          highlight-current
          default-expand-all
          :expand-on-click-node="false"
          @node-click="handleNodeClick"
        >
          <template #default="{ node }">
            <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
              <span class="flex-1 flex items-center gap-1 truncate pr-3">
                <svg v-if="node.isLeaf" class="icon svg-icon" aria-hidden="true">
                  <use xlink:href="#icon-xiangmu"></use>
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
import { head, isEmpty } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

defineProps({
  treeTitle: {
    type: String
  }
})

const treeLevelFields = {
  parent: 'Building',
  children: '起始Floor'
}

const { bomTable } = storeToRefs(dataTemplateMixStore)

const tree = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const label = head(bomTable.value.dataClone)?.[treeLevelFields.parent]
  const children = [
    ...new Set(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument,@typescript-eslint/no-unsafe-return
      bomTable.value.dataClone.map((item: any) => item[treeLevelFields.children])
    )
  ]
    .sort((a, b) => parseInt(a) - parseInt(b))
    .map((label: any) => {
      return {
        label,
        id: label
      }
    })
  const data = [
    {
      label,
      id: label,
      children
    }
  ]
  return {
    data
  }
})

const handleNodeClick = (data, node) => {
  const { dataClone } = bomTable.value
  const filterField = node.isLeaf ? treeLevelFields.children : treeLevelFields.parent
  bomTable.value.data = dataClone.filter(
    (item: any) => item[filterField] === data.label
  )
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
