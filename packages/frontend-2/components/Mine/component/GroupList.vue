<template>
  <ElScrollbar class="w-full h-full collapse mt-1">
    <ElCollapse v-model = "collapse.active">
      <ElCollapseItem :title = "single.titleName" :name = "single.titleName" :key = "single.titleName" v-for="(single, index) in data" class="mb-1">
        <MineComponentCellEditTable
          v-bind = "$attrs"
          :data = "single.children"
          :columns = "columns"
        />
      </ElCollapseItem>
    </ElCollapse>
  </ElScrollbar>
</template>

<script lang="ts" setup>
  const props = defineProps({
    data : {
      type : Object
    },
    columns : {
      type : Array
    }
  })
  const collapse = ref({
    active : []
  })
  console.log('props.data',props.data)
  console.log('props.columns',props.columns)
</script>

<style scoped lang = "scss">
  .el-collapse{
    &-item{
      &__content{
        padding-bottom: 0 !important;
      }
    }
  }
</style>
