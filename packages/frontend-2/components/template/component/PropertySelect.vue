<template>
  <article class = "property-select">
      <section>
        <div class = "header flex justify-between p-4">
            <div class = "title">属性选择</div>
            <div class = "title-append">
                <ElButton text type = "primary" :icon = "Plus" :disabled = "tabs.active === 'modelProperty'">添加属性</ElButton>
            </div>
        </div>
      </section>
      <section class = "tab">
        <ElTabs v-model = "tabs.active">
            <ElTabPane v-for = "{label,name} in tabs.list" :key = "name" :name = "name" :label = "label"></ElTabPane>
        </ElTabs>
      </section>
  </article>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
const tabs = ref({
  active : 'modelProperty',
  list : [
    {name : 'modelProperty',label : '模型属性'},
    {name : 'userProperty',label : '用户属性'}
  ]
})
</script>

<style scoped lang = "scss">
  .property-select{
    .header {
      .title{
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
