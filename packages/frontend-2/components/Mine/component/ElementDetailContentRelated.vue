<template>
  <div class="content-related">
    <section class="header py-4 px-4">
      <ElPageHeader @back="handleToContent">
        <template #title>
          <span>相关类型、规格构件</span>
        </template>
      </ElPageHeader>
    </section>
    <section class="filter flex items-center px-4">
      <span class="w-[60px] text-sm font-bold">筛选</span>
      <ElSelect v-model="row.filterTags" clearable filterable size="default">
        <ElOption
          v-for="{ value, label } in select.filterTags"
          :key="value"
          :value="value"
          :label="label"
        ></ElOption>
      </ElSelect>
    </section>
    <section class="cards">
      <div class="cards-item" v-for="item in row.elementCardList" :key="item.id">
        <div class="cards-item-left">
          <ElImage :src="item.previewImage" class="w-full h-full"></ElImage>
        </div>
        <div class="cards-item-right flex-1 justify-between">
          <div class="title">
            <span class="title">{{ item.title }}</span>
            <MineComponentElementDetailTags :tags="item.tags" />
          </div>
          <div class="button ml-2">
            <ElButton type="text" class="!px-1">查看</ElButton>
            <ElButton type="text" class="!ml-1 !px-1">替换</ElButton>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElPageHeader } from 'element-plus'
const props = defineProps({
  row: {
    type: Object,
    default: () => {}
  }
})
const emits = defineEmits(['to-content'])

const select = ref({
  filterTags: []
})
const handleToContent = () => {
  emits('to-content')
}
</script>

<style scoped lang="scss">
.content-related {
  :deep .header {
    .el-page-header {
      &__back {
        .el-page-header__icon {
          font-size: 20px;
        }
        .el-page-header__title {
          font-size: 18px;
          font-weight: 600;
        }
      }
      .el-divider {
        display: none;
      }
    }
  }
  .cards {
    padding: 16px;
    &-item {
      padding: 12px;
      box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.12);
      display: flex;
      &-left {
        width: 100px !important;
        height: 76px !important;
      }
      &-right {
        display: flex;
        margin-left: 12px;
        .title {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .button {
          display: flex;
          align-items: center;
        }
      }
    }
  }
}
</style>
