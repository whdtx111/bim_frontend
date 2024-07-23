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
      <ElInput
        v-model="tabs.search" placeholder="搜索名称" clearable :prefix-icon="Search"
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
    <section>
<!--      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTableV2
            :columns="table.columns"
            :data="table.data"
            :width="width"
            :height="height"
          />
        </template>
      </ElAutoResizer>-->
      <ClientOnly>
        <ElTableV2
          :columns = "columns"
          :data="data"
        />
      </ClientOnly>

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

const columns = ref([
  {title : '属性名称',dataKey : 'propertyName',key : 'propertyName'},
  {title : '单位',dataKey : 'unit',key :'unit'},
  {title : '类别',dataKey : 'category',key : 'category'},
])
const data = ref([
  {propertyName : 'Category',unit : 'N/A',category : '基础结构'},
  {propertyName : 'Type',unit : 'm',category : '基础结构'},
  {propertyName : '桩长L',unit : 'N/A',category : '基础结构'},
  {propertyName : '构建编码',unit : 'm',category : '基础结构'}
])
const table : any = ref({
  columns : [
    {title : '属性名称',dataKey : 'propertyName'},
    {title : '单位',dataKey : 'unit'},
    {title : '类别',dataKey : 'category'},
  ],
  data : [
    {propertyName : 'Category',unit : 'N/A',category : '基础结构'},
    {propertyName : 'Type',unit : 'm',category : '基础结构'},
    {propertyName : '桩长L',unit : 'N/A',category : '基础结构'},
    {propertyName : '构建编码',unit : 'm',category : '基础结构'},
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
