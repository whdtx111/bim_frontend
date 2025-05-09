<template>
  <div class="resource-preset">
    <section>
      <PlatformMgtComponentsTitle title="预置资源" />
    </section>
    <section class="card">
      <ElCard>
        <ElTabs v-model="tabs.active">
          <ElTabPane
            v-for="{ name, label } in tabs.list"
            :key="name"
            :name="name"
            :label="label"
          ></ElTabPane>
        </ElTabs>
        <div class="card-content">
          <component :is="component[tabs.active]"></component>
        </div>
      </ElCard>
    </section>
  </div>
</template>

<script lang="ts" setup>
const tabs = ref({
  active: 'propertyMgt',
  list: [
    { label: '属性管理', name: 'propertyMgt' },
    { label: 'EBS管理', name: 'ebsMgt' },
    { label: 'WBS管理', name: 'wbsMgt' },
    { label: '分类编码管理', name: 'classifyCodeMgt' },
    { label: '标准构件管理', name: 'standardElementMgt' },
    { label: '数据模板', name: 'dataTemplate' },
    { label: '项目信息字段', name: 'projectInfoFields' },
    { label: '数据模板元数据字段', name: 'metaInfoFields' }
  ]
})
const component = ref({
  wbsMgt: defineAsyncComponent(() => import('./components/wbsMgt.vue')),
  ebsMgt: defineAsyncComponent(() => import('./components/ebsMgt.vue')),
  classifyCodeMgt: defineAsyncComponent(
    () => import('./components/classifyCodeMgt.vue')
  ),
  propertyMgt: defineAsyncComponent(() => import('./components/PropertyMgt.vue')),
  projectInfoFields: defineAsyncComponent(
    () => import('./components/projectInfoFields.vue')
  ),
  standardElementMgt: defineAsyncComponent(
    () => import('./components/standardElementMgt.vue')
  )
})
</script>

<style scoped lang="scss">
.resource-preset {
  height: 100%;
  padding: 16px;
  position: relative;
  :deep .card {
    height: calc(100% - 48px);
    .el-card {
      height: 100%;
      &__body {
        height: 100%;
        padding: 8px 16px;
        .card-content {
          height: calc(100% - 54px);
        }
      }
    }
  }
}
</style>
