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
            :row-group-node="table.rowGroupNode"
            :area-config="table.areaConfig"
            :span-method="handleSpanMethod"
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

const { currentTreeNodeData, bomTable, currentTableColumn } =
  storeToRefs(dataTemplateMixStore)

const bomCategoryInfoRef = ref()
const table = ref({
  rowGroupNode: '构件类型',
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
  },
  areaConfig: {
    excludeFields: ['构件类型']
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

const handleSpanMethod = ({ row, column }) => {
  const tableRef = bomTable.value.ref
  if (tableRef && tableRef.isAggregateRecord(row)) {
    if (column.field === table.value.rowGroupNode) {
      const colspan = currentTableColumn.value.reduce((acc, cur) => {
        if (cur?.children) {
          acc += cur?.children.length
        } else {
          acc += 1
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return acc
      }, 0)
      return { rowspan: 1, colspan }
    }
    return { rowspan: 0, colspan: 0 }
  }
  return { rowspan: 1, colspan: 1 }
}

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
