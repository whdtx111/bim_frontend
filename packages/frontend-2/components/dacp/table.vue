<template>
  <div class="h-full">
    <div class="h-6 flex p-2 bg-white">
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Tickets /></ElIcon>
        <span class="text-xs">数据视图</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Hide /></ElIcon>
        <span class="text-xs">显示/隐藏</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Filter /></ElIcon>
        <span class="text-xs">筛选</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Memo /></ElIcon>
        <span class="text-xs">分类成组</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><BrushFilled /></ElIcon>
        <span class="text-xs">着色</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Download /></ElIcon>
        <span class="text-xs">导入模板</span>
      </div>
    </div>
    <ElAutoResizer style="height: 200px">
      <template #default="{ height, width }">
        <ElTableV2
          :columns="columns"
          :data="data"
          :width="width"
          :height="height"
          fixed
          :header-height="28"
          :row-height="24"
          header-class="text-xs"
          cache="10"
          :border="true"
        />
      </template>
    </ElAutoResizer>
  </div>
</template>
<script setup lang="ts">
interface columnsRow {
  title: string
  key: string
  dataKey: string
  width: number
}

const tableData = useModelTableData().value as { filterHeader: any; tableList: any }
// const columns = ref([] as columnsRow[])
// const data = ref([] as any)
// let data = ref([]) as any
// 计算宽度
const calcWidth = (str: any) => {
  let flexWidth = 0
  for (const char of str) {
    if ((char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z')) {
      // 如果是英文字符，为字符分配8个单位宽度
      flexWidth += 10
    } else if (char >= '\u4e00' && char <= '\u9fa5') {
      // 如果是中文字符，为字符分配20个单位宽度
      flexWidth += 20
    } else {
      // 其他种类字符，为字符分配5个单位宽度
      flexWidth += 5
    }
  }
  if (flexWidth < 50) {
    // 设置最小宽度
    flexWidth = 100
  }
  if (flexWidth > 550) {
    // 设置最大宽度
    flexWidth = 300
  }
  return flexWidth
}

const columns = computed(() => {
  return tableData.filterHeader.map((item: any) => {
      return {
        title: item.name,
        key: item.value,
        dataKey: item.value,
        width: calcWidth(item.name)
      }
    })
})
const data = computed(() => {
  return tableData.filterHeader.length > 0 ? tableData.tableList : []
})
// watch(
//   () => tableData.filterHeader,
//   (newVal, oldVal) => {
//     console.log('newVal.filterHeader===========', newVal);
//     columns.value = newVal.map((item: any) => {
//       return {
//         title: item.name,
//         key: item.value,
//         dataKey: item.value,
//         width: calcWidth(item.name)
//       }
//     })
//   }
// )
// watch(
//   () => tableData.tableList,
//   (newVal, oldVal) => {
//     console.log('newVal.tableList===========', newVal);
//     data.value = newVal
//   }
// )
</script>
