<template>
  <div class="pagination">
    <div>
      {{ `${pageRange.startIndex}-${pageRange.endIndex}，共${total}项` }}
    </div>
    <ElPagination
      v-model:current-page="pagination.currentPage"
      v-model:page-size="pagination.pageSize"
      :page-sizes="pagination.pageSizes"
      size="default"
      layout="prev, pager, next, sizes"
      :total="total"
      v-bind="$attrs"
    />
  </div>
</template>

<script lang="ts" setup>
import { ElPagination } from 'element-plus'
const props = defineProps({
  total: {
    type: Number
  },
  tableData: {
    type: Array
  }
})
interface Pagination {
  currentPage: number
  pageSize: number
  pageSizes: Array<number>
  total: number
}

interface PageRange {
  startIndex: number
  endIndex: number
}

const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})

const pageRange = computed<PageRange>(() => {
  const { pageSize, currentPage } = pagination.value
  const tableLength = props.tableData.length
  const startIndex = pageSize * (currentPage - 1) + 1
  const endIndex = startIndex + tableLength - 1
  return {
    startIndex,
    endIndex
  }
})

defineExpose({
  pagination
})
</script>

<style scoped lang="scss">
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: end;
  height: 100%;
}
</style>
