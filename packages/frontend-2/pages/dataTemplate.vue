<template>
  <div>
    <div class="page-template mt-half-3 pd-1 flex items-center">
      <h3>数据模板</h3>
      <ElSelect v-model="tableSpecies" style="width: 160px; margin-right: 12px">
        <ElOption
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </ElSelect>
      <div class="page-template-icons">
        <span class="page-template-icon">
          <i class="iconfont icon-wenjian-daoru"></i>
        </span>
        <span class="page-template-icon">
          <i class="iconfont icon-bianji"></i>
        </span>
        <span class="page-template-icon">
          <i class="iconfont icon-quanxian"></i>
        </span>
        <span class="page-template-icon">
          <i class="iconfont icon-fenxiang-m"></i>
        </span>
      </div>
    </div>
    <ElTabs
      v-model="activeName"
      type="card"
      class="page-template-tabs"
      :tab-position="'bottom'"
    >
      <ElTabPane label="数据交换模板" name="first">
        <div class="page-template-container flex flex-row flex-nowrap">
          <ExchangeMenu />
          <ExchangeTable :key="'exchange'" />
        </div>
      </ElTabPane>
      <ElTabPane label="工程分解结构" name="second" :style="{ marginLeft: '5px' }">
        <div class="page-template-resolve flex flex-row flex-nowrap">
          <ResolveMenu />
          <ResolveList />
          <ResolveTable />
        </div>
      </ElTabPane>
    </ElTabs>
  </div>
</template>
<script setup lang="ts">
definePageMeta({
  layout: 'fullscreen'
})

const tableSpecies = ref('梁统计表')

const options = [
  { value: '梁统计表', label: '梁统计表' },
  { value: '基本墙', label: '基本墙' }
]

const activeName = ref('first')

onMounted(() => {})
</script>
<style scoped>
.page-template {
  width: 100%;
  height: 60px;
  background-color: #fff;

  h3 {
    font-size: 24px;
    margin-right: 20px;
    font-family: 'PingFang PC';
    color: #000;
    font-weight: bold;
  }
  &-icon {
    width: 35px;
    height: 35px;
    display: inline-block;
    box-shadow: 1px 1px 5px 2px rgba(206, 206, 206, 0.2);
    margin-right: 10px;
    cursor: pointer;
    text-align: center;
    line-height: 35px;
    font-weight: bold;
  }
  &-tabs {
    :deep(.el-tabs__nav) {
      border: none;
    }
    :deep(.el-tabs__header) {
      margin-top: 0;
      border: none;
    }
    :deep(.el-tabs__content) {
      overflow: visible;
    }
    :deep(.el-tabs__item) {
      margin-left: 10px;
      border-top: none !important;
      border-bottom-right-radius: 10px;
      border-bottom-left-radius: 10px;
      background-color: #fff;
    }
    :deep(.is-active) {
      color: #000;
      border-color: rgba(211, 215, 221, 1);
      background-color: rgba(230, 234, 239, 1);
    }
  }
}

.pd-1 {
  padding: 1rem;
}

.mt-half-3 {
  margin-top: 3.5rem;
}
</style>
