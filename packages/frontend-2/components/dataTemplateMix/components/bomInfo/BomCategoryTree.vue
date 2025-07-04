<template>
  <div class="category-tree">
    <section class="title">{{ treeTitle }}</section>
    <section class="tree">
      <ElScrollbar v-if="!isEmpty(tree.data)">
        <ElTree
          node-key="id"
          :data="tree.data"
          :props="tree.props"
          highlight-current
          default-expand-all
          :expand-on-click-node="false"
          @node-click="handleNodeClick"
        >
          <template #default="{ node }">
            <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
              <span class="flex-1 flex items-center gap-1">
                <svg v-if="node.isLeaf" class="icon svg-icon" aria-hidden="true">
                  <use xlink:href="#icon-document-color-copy"></use>
                </svg>
                <svg v-else class="icon svg-icon" aria-hidden="true">
                  <use xlink:href="#icon-wenjianjia-moren"></use>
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
import { isEmpty } from 'lodash-es'

const tree = ref({
  data: [],
  props: {}
})
defineProps({
  treeTitle: {
    type: String
  }
})

const handleNodeClick = () => {}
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
