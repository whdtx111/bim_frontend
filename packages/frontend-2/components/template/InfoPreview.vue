<template>
  <div class = "info-preview">
    <el-tabs v-model = "tab.active"  type="border-card">
      <el-tab-pane :key = "name" :name = 'name' :label = "label" v-for = "{name,label} in tab.list"></el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
  const tab = ref({
      active : 'projectInfo',
    list : [
      {name : 'projectInfo',label : '项目信息'},
      {name : 'systemInfo',label : '系统专业信息'},
      {name : 'wbsInfo',label : '构建信息'},
    ]
  })
</script>

<style scoped lang = "scss">
  .info-preview {
    width: 100%;
    height: 100%;
    padding : 16px;
    :deep .el-tabs {
      &__item{
        clip-path: polygon(0 0, 111px 0, 160px 200px, 0 200px);
      }
    }
  }
</style>
