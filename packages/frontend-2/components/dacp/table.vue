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
import gpcData from './data.json'
let columns = ref([]) as any
// let data = ref([]) as any
const { headerVOList, parameterData } = gpcData.data
columns.value = headerVOList.map((item: any) => {
  return {
    title: item.name,
    key: item.value,
    dataKey: item.value,
    width: item.name.length * 20
  }
})
const data = parameterData
</script>
