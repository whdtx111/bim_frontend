<template>
  <div class="bom-info">
    <section class="flex-1 h-full p-3 bom-info-container">
      <ElSplitter>
        <ElSplitterPanel :size="240" :min="240" class="left">
          <BomCategoryTree v-bind="$attrs" />
        </ElSplitterPanel>
        <ElSplitterPanel :min="500" class="right" :resizable="false">
          <BomCategoryTable
            class="bom-category-table"
            :aggregate-config="table.aggregateConfig"
            row-group-node="构件类型"
            v-bind="$attrs"
            @cell-click="handleCellClick"
          />
        </ElSplitterPanel>
      </ElSplitter>
      <BomCategoryInfo ref="bomCategoryInfoRef" v-bind="$attrs" />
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

const { currentTreeNodeData } = storeToRefs(dataTemplateMixStore)

const bomCategoryInfoRef = ref()
const table = ref({
  aggregateConfig: {
    groupFields: ['构件类型'],
    mode: 'column',
    showTotal: true
    /*initialAggFuncMethod(res) {
      debugger
    },
    contentMethod(red) {
      debugger
    }*/
  }
})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value?.id,
  (id) => {
    if (id) {
      dataTemplateMixStore.getTableColumn()
      dataTemplateMixStore.getBomTableData()
    }
  },
  {
    immediate: true
  }
)

const handleCellClick = ({ row, column }: any) => {
  if (!row.isAggregate) {
    //bomCategoryInfoRef.value.handleOpen(row)
  }
}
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
  :deep .bom-category-table {
    --vxe-ui-table-header-background-color: #fff !important;
    .vxe-table .vxe-header--column .vxe-cell {
      background-color: #fff;
    }
  }
  &-container {
    :deep .el-overlay {
      position: absolute;
    }
  }
}
</style>
