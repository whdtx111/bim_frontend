<template>
  <div class="project-info table">
    <ElAutoResizer>
      <template #default="{ height }">
        <ElTable
          v-loading="table.loading"
          :data="table.data"
          class="w-full"
          :height="height"
          :span-method="handleSpanMethod"
          border
          show-overflow-tooltip
        >
          <ElTableColumn :prop="prop" :label="label" v-for = "({prop,label}) in table.columns" :key = "prop"/>
        </ElTable>
      </template>
    </ElAutoResizer>
  </div>
</template>

<script lang="ts" setup>
import {spanMethod} from "~/lib/common/helpers/utils";

const table: any = ref({
  data: [],
  columns : [
    {prop : 'category',label : '属性组'},
    {prop : 'name',label : '属性名称'},
    {prop : 'units',label : '单位'},
    {prop : 'parameterType',label : '参数类型'},
  ],
  loading: false
})
const handleSpanMethod = (params: any) => {
  const fields = ['category']
  return spanMethod(params, fields, unref(table).data)
}

defineExpose({
  table
})
</script>

<style scoped lang="scss">
.project-info {
  height: 100%;
  box-shadow: 0px 0px 12px 0px #0000001F;
}
</style>
