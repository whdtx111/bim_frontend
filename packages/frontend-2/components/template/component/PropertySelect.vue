<template>
  <article class="property-select">
    <section>
      <div class="header flex justify-between p-4 pb-2">
        <div class="title">属性选择</div>
        <div class="title-append">
          <ElButton text type="primary" :icon="Plus" :disabled="tabs.active === 'modelProperty'">添加属性</ElButton>
        </div>
      </div>
    </section>
    <section class="tab relative">
      <ElTabs v-model="tabs.active">
        <ElTabPane v-for="{label,name} in tabs.list" :key="name" :name="name" :label="label"></ElTabPane>
      </ElTabs>
      <ElInput v-model="tabs.search" placeholder="搜索名称" clearable :prefix-icon="Search"
               class="!absolute !w-[150px] right-4 top-2"></ElInput>
    </section>
    <section>
      <ElForm :model="form" inline class="pl-4">
        <template v-if="tabs.active === 'modelProperty'">
          <ElFormItem label="类别">
            <ElSelect v-model="form.category" clearable filterable class="!w-[110px]" placeholder="请选择类别">
              <ElOption v-for="{value,label} in select.category" :key="value" :value="value" :label="label"></ElOption>
            </ElSelect>
          </ElFormItem>
        </template>
        <template v-if="tabs.active === 'userProperty'">
          <ElFormItem label="参数组">
            <ElSelect v-model="form.category" clearable filterable class="!w-[110px]" placeholder="请选择参数组">
              <ElOption v-for="{value,label} in select.category" :key="value" :value="value" :label="label"></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="属性集">
            <ElSelect v-model="form.category" clearable filterable class="!w-[110px]" placeholder="请选择属性集">
              <ElOption v-for="{value,label} in select.category" :key="value" :value="value" :label="label"></ElOption>
            </ElSelect>
          </ElFormItem>
        </template>
      </ElForm>
    </section>
  </article>
</template>

<script setup lang="ts">
import { Plus, Search } from '@element-plus/icons-vue'

const tabs = ref({
  active: 'modelProperty',
  list: [
    { name: 'modelProperty', label: '模型属性' },
    { name: 'userProperty', label: '用户属性' }
  ],
  search: ''
})
const form = ref({
  category: ''
})
const select = ref({
  category: [
    { value: '1', label: '结构基础' }
  ]
})
</script>

<style scoped lang="scss">
.property-select {
  .header {
    .title {
      //styleName: regular/large;
      font-family: Inter;
      font-size: 18px;
      font-weight: 400;
      line-height: 26px;
      color: rgba(0, 0, 0, 1);
    }
  }
}
</style>
