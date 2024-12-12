<template>
  <div class="content-lod">
    <section class="header py-4 px-4">
      <ElPageHeader @back="handleToContent">
        <template #title>
          <span>LOD/LOI详细信息</span>
        </template>
      </ElPageHeader>
    </section>
    <section class="form-detail px-4">
      <div class="form-detail-item">
        <span class="label">编码系统</span>
        <span class="value">{{ row.codeSystem }}</span>
      </div>
      <div class="form-detail-item">
        <span class="label">交付负责人</span>
        <span class="value">{{ row.owner }}</span>
      </div>
      <div class="form-detail-item">
        <span class="label">描述说明</span>
        <span class="value">{{ row.description }}</span>
      </div>
    </section>
    <section class="divider">
      <ElDivider />
    </section>
    <section class="form-detail-level px-4">
      <div class="title">
        <span>选择详细级别和信息级别</span>
      </div>
      <div class="content gap-3">
        <div class="flex flex-1 items-center">
          <span class="w-[115px]">LOD（详细级别）</span>
          <ElSelect
            v-model="row.lod"
            clearable
            filterable
            size="default"
            class="flex-1"
          >
            <ElOption
              v-for="{ value, label } in select.lod"
              :key="value"
              :value="value"
              :label="label"
            ></ElOption>
          </ElSelect>
        </div>
        <div class="flex flex-1 items-center">
          <span class="w-[110px]">LOI（详细级别）</span>
          <ElSelect
            v-model="row.loi"
            clearable
            filterable
            size="default"
            class="flex-1"
          >
            <ElOption
              v-for="{ value, label } in select.loi"
              :key="value"
              :value="value"
              :label="label"
            ></ElOption>
          </ElSelect>
        </div>
      </div>
    </section>
    <section class="tab p-4">
      <section>
        <ElTabs v-model="tab.active" type="card">
          <ElTabPane
            v-for="{ label, name } in tab.list"
            :name="name"
            :label="label"
          ></ElTabPane>
        </ElTabs>
      </section>
      <template v-if="tab.active === 'lod'">
        <section class="title-overview mb-4">
          <span>LOD 300</span>
        </section>
        <section class="drawing mb-4">
          <div class="title">图纸示例</div>
          <ElImage src=""></ElImage>
        </section>
        <section class="description mb-4">
          <div class="title">要求描述</div>
          <div class="content">
            <span>
              视觉发展显示总体尺寸的协调性和建筑不同元素之间的主要关系。
              可以为专业分包商或制造商提供技术设计、制造和安装的简要说明。这将包括关键的尺寸协调，性能要求和质量的完成。
            </span>
          </div>
        </section>
        <section class="purpose mb-4">
          <div class="title">目的</div>
          <div class="content">
            <span>
              在设计开发阶段提供建议书的视觉表达，并允许更大的空间协调，确认技术设计阶段的概要。
            </span>
          </div>
        </section>
      </template>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElPageHeader } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useDict } from '~/lib/common/helpers/dict'
const appStore = useAppStore()

const props = defineProps({
  row: {
    type: Object,
    default: () => {}
  }
})
const emits = defineEmits(['to-content'])

const select = ref({
  ...appStore.dictSelect,
  loi: useDict().loi
})

const tab = ref({
  active: 'lod',
  list: [
    { name: 'lod', label: '详细级别（LOD）' },
    { name: 'loi', label: '信息级别（LOI）' }
  ]
})
const handleToContent = () => {
  emits('to-content')
}
</script>

<style scoped lang="scss">
.content-lod {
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
  .form-detail {
    display: flex;
    flex-direction: column;
    gap: 10px;
    &-item {
      display: flex;
      align-items: center;
      gap: 20px;
      font-size: 14px;
    }
    &-level {
      display: flex;
      flex-direction: column;
      gap: 6px;
      > .title {
        font-size: 14px;
      }
      .content {
        display: flex;
        flex-direction: row !important;
        font-size: 14px;
      }
    }
  }
  :deep .tab {
    font-size: 14px;
    .el-tabs {
      &__header {
        background: var(--Color-Fill-fill-color-light, rgba(245, 247, 250, 1));
        .el-tabs__nav-scroll {
          padding-left: 0;
          .el-tabs__nav {
            border-right: none;
          }
          .el-tabs__item {
            &.is-active {
              background-color: #fff;
            }
          }
        }
      }
    }
    .title-overview {
      font-size: 14px;
      font-weight: 600;
    }
    .drawing {
      .title {
        font-size: 14px;
        color: rgba(78, 89, 105, 1);
      }
    }
    .description {
      .title {
        font-size: 14px;
        color: rgba(78, 89, 105, 1);
      }
      .content {
        color: rgba(134, 144, 156, 1);
      }
    }
    .purpose {
      .title {
        font-size: 14px;
        color: rgba(78, 89, 105, 1);
      }
      .content {
        color: rgba(134, 144, 156, 1);
      }
    }
  }
}
</style>
