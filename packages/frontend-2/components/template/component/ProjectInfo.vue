<template>
    <div class = "project-info table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ClientOnly>
            <ElTableV2
              :columns="table.columns"
              :data="table.data"
              :width="width"
              :height="height"
              :estimated-row-height="40"
            />
          </ClientOnly>
        </template>
      </ElAutoResizer>
    </div>
</template>

<script lang="ts" setup>

  const table: any = ref({
    columns: [
      {
        title: '属性组', dataKey: 'category', key: 'name', width: 180
      },
      {
        title: '属性名称', dataKey: 'name', key: 'name', width: 180
      },
      {
        title: '属性值', dataKey: 'value', key: 'value', width: 180
      },
      {title: '单位', dataKey: 'units', key: 'units'},
      {title: '参数类型', dataKey: 'category', key: 'category'}
    ],
    data : []
  })
</script>

<style scoped lang = "scss">
  .project-info{
    height: 100%;
  }
</style>
