<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="title">
        <span>构件校验</span>
      </div>
    </template>

    <section class="panel">
      <div class="panel-content">124</div>
      <div class="panel-footer">
        <ElButton type="primary" @click="handleGenerateReport">生成报告</ElButton>
      </div>
    </section>
    <ViewerElementCheckComponentsReport ref="reportRef" />
  </ViewerLayoutPanel>
</template>

<script lang="ts" setup>
const reportRef = ref()
const handleGenerateReport = () => {
  reportRef.value.handleOpen()
}
</script>

<style scoped lang="scss">
.title {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
}
.panel {
  min-height: 300px;
  &-content {
  }
  &-footer {
    position: absolute;
    padding: 12px;
    right: 0;
    bottom: 0;
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
