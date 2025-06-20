<template>
  <div class="model-tree">
    <section class="tree-all">
      <div class="title">
        <span class="label">所有构件</span>
        <span class="num">11/128</span>
      </div>
      <div class="flex items-center justify-between gap-2 py-3">
        <ElInput v-model="subitemName" placeholder="搜索名称" size="default" clearable>
          <template #prefix>
            <ElIcon class="el-input__icon">
              <Search />
            </ElIcon>
          </template>
        </ElInput>
        <CommonCollapse @collapse="handleCollapseLeft" />
      </div>
      <div class="tree">
        <ElAutoResizer>
          <template #default="{ height }">
            <ElTreeV2
              ref="treeRef"
              :data="[]"
              node-key="id"
              class="!bg-transparent max-h-full pt-2"
              show-checkbox
              check-on-click-node
              :filter-method="handleFilterNode"
              :empty-text="'未搜索到匹配结果'"
              :height="height"
            ></ElTreeV2>
          </template>
        </ElAutoResizer>
      </div>
    </section>
    <section class="px-8">
      <ElButton size="default" type="primary">移除</ElButton>
      <ElButton size="default" type="primary">添加</ElButton>
    </section>
    <section class="tree-select">
      <div class="title">
        <span class="label">已添加构件</span>
        <span class="num">16</span>
      </div>
      <div class="flex items-center justify-between gap-2 py-3">
        <ElInput v-model="entityName" placeholder="搜索名称" size="default" clearable>
          <template #prefix>
            <ElIcon class="el-input__icon">
              <Search />
            </ElIcon>
          </template>
        </ElInput>
        <CommonCollapse @collapse="handleCollapseRight" />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElTreeV2 } from 'element-plus'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const tree = ref({
  data: [],
  selectData: []
})

const handleGetModelTreeData = () => {
  dataTemplateMixStore.getModelTreeData()
}

const handleFilterNode = () => {}

const handleCollapseLeft = () => {}
const handleCollapseRight = () => {}

onMounted(() => {
  handleGetModelTreeData()
})
</script>

<style scoped lang="scss">
.model-tree {
  display: flex;
  align-items: center;
  .tree-all {
    flex-grow: 1;
    background-color: #f2f4f7;
    padding: 12px 16px;
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > .label {
        color: #000000;
        font-size: 16px;
        font-weight: 600;
      }
      > .num {
        color: #98a2b3;
        font-size: 12px;
        font-weight: 500;
      }
    }
    .tree {
      height: 390px;
    }
  }
  .tree-select {
    flex-grow: 1;
    background-color: #f2f4f7;
    padding: 12px 16px;
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > .label {
        color: #000000;
        font-size: 16px;
        font-weight: 600;
      }
      > .num {
        color: #98a2b3;
        font-size: 12px;
        font-weight: 500;
      }
    }
    .tree {
      height: 390px;
    }
  }
}
</style>
