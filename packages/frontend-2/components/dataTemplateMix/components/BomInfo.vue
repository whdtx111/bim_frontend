<template>
  <div class="bom-info">
    <section class="flex-1 h-full p-3">
      <ElSplitter>
        <ElSplitterPanel :size="240" :min="240" class="left">
          <BomCategoryTree v-bind="$attrs" />
        </ElSplitterPanel>
        <ElSplitterPanel :min="500" class="right" :resizable="false">
          <BomCategoryTable
            :aggregate-config="table.aggregateConfig"
            :edit-config="table.editConfig"
            row-group-node="构件类型"
          />
        </ElSplitterPanel>
      </ElSplitter>
    </section>
    <section class="info-box">
      <BomCategoryInfo />
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElSplitter, ElSplitterPanel } from 'element-plus'
import BomCategoryTree from './bomInfo/BomCategoryTree.vue'
import BomCategoryTable from './bomInfo/BomCategoryTable.vue'
import BomCategoryInfo from './bomInfo/BomCategoryInfo.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const table = ref({
  aggregateConfig: reactive({
    groupFields: ['构件类型']
  }),
  editConfig: {
    trigger: 'click',
    mode: 'cell',
    showStatus: true,
    showIcon: false
    /*beforeEditMethod ({ columnIndex }) {
      if (columnIndex === 1) {
        return false
      }
      return true
    }*/
  }
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.value?.currentNode.data ?? {})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value?.id,
  (id) => {
    if (id) {
      dataTemplateMixStore.getBomTableColumn()
    }
  },
  {
    immediate: true
  }
)
</script>

<style scoped lang="scss">
.bom-info {
  height: 100%;
  display: flex;
  :deep .el-splitter {
    border: 1px solid #d0d5dd;
    .el-splitter-bar__dragger {
      &:before {
        background-color: #d0d5dd;
        width: 1px;
      }
    }
    .left {
      background-color: #fff;
    }
    .right {
      display: flex;
      justify-content: center;
      background-color: #fff;
    }
  }
  .info-box {
    height: 100%;
    background-color: #fff;
  }
}
</style>
