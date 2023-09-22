<template>
  <div class="h-full">
    <div class="h-30 flex ml-4 p-2 bg-white">
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">数据视图</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">显示/隐藏</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">筛选</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">分类成组</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">着色</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <img src="~~/assets/images/unfold.png" class="h-3 w-3 mr-2" alt="unfold" />
        <span class="text-xs">导入模板</span>
      </div>
    </div>
    <ElAutoResizer>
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
        />
      </template>
    </ElAutoResizer>
  </div>
</template>
<script setup lang="ts">
const generateColumns = (length = 10, prefix = 'column-', props?: unknown) =>
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  Array.from({ length }).map((_, columnIndex) => ({
    ...props,
    key: `${prefix}${columnIndex}`,
    dataKey: `${prefix}${columnIndex}`,
    title: `Column ${columnIndex}`,
    width: 150
  }))

const generateData = (
  columns: ReturnType<typeof generateColumns>,
  length = 200,
  prefix = 'row-'
) =>
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  Array.from({ length }).map((_, rowIndex) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return columns.reduce(
      (rowData, column, columnIndex) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        rowData[column.dataKey] = `Row ${rowIndex} - Col ${columnIndex}`
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return rowData
      },
      {
        id: `${prefix}${rowIndex}`,
        parentId: null
      }
    )
  })

const columns = [
  {
    key: 'aa',
    dataKey: 'aa',
    title: '对象标签',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '执行_单位',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '位置_代码',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: 'Uniclass 1级',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: 'Uniclass 2级',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '清单_代码',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '技术规范施工',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: 'Uniclass 2级',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '族和类型',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '描述',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '区域（m2)',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '量化_单位',
    width: 150
  },
  {
    key: 'aa',
    dataKey: 'aa',
    title: '颜色',
    width: 150
  }
]
const data = generateData(columns, 1000)
</script>
