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
          <ElTableColumn prop="category" label="属性组"/>
          <ElTableColumn prop="name" label="属性名称"/>
          <ElTableColumn prop="value" label="属性值"/>
          <ElTableColumn prop="units" label="单位"/>
          <ElTableColumn prop="parameterType" label="参数类型"/>
        </ElTable>
      </template>
    </ElAutoResizer>
  </div>
</template>

<script lang="ts" setup>
import {spanMethod} from "~/lib/common/helpers/utils";

const table: any = ref({
  data: [],
  loading: false
})
const handleSpanMethod = (params: any) => {
  const fields = ['category']
  return spanMethod(params, fields, unref(table).data)
}
</script>

<style scoped lang="scss">
.project-info {
  height: 100%;
}
</style>
