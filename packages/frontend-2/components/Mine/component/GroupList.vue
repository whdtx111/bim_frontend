<template>
  <ElScrollbar class="w-full h-full collapse mt-2">
    <ElCollapse v-model="collapse.active">
      <ElCollapseItem
        v-for="single in data" :key="single.titleName" :title="single.titleName" :name="single.titleName"
        class="mb-2">
        <template #title>
          <span class="title">{{ single.titleName }}</span>
        </template>
        <div :style="{height : single.children.length < 5 ? 40 * single.children.length + 46 + 'px' : 40 * 5 + 'px'}">
          <MineComponentCellEditTable
            v-if="collapse.active.includes(single.titleName)"
            :key="single.titleName"
            v-bind="$attrs"
            :show-button-class="true"
            :data="single.children"
            :columns="columns"
          />
        </div>

      </ElCollapseItem>
    </ElCollapse>
  </ElScrollbar>
</template>

<script lang="ts" setup>
const props = defineProps({
  data: {
    type: Object
  },
  columns: {
    type: Array
  }
})
const collapse = ref({
  active: []
})
console.log('props.data', props.data)
console.log('props.columns', props.columns)
</script>

<style scoped lang="scss">
:deep .el-collapse {
  &-item {
    border: 1px solid #D0D5DD;

    &__header {
      background-color: #fff !important;

      .title {
        background-color: #D9E8FF;
        padding: 0 12px 0 12px;
        gap: 10px;
        border-radius: 4px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    &__content {
      padding-bottom: 0 !important;
    }
  }
}
</style>
