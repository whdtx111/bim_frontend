<template>
  <div class = "system-info">
      <section>
          <span class = "view-level-title">选择层级查看</span>
          <span>
             <el-segmented v-model="segment.active" :options="segment.options"/>
          </span>
      </section>
  </div>
</template>


<script lang="ts" setup>
  const segment = ref({
    active : '',
    options : ['1-分部工程','2-子分部工程','3-分项工程','4-位置']
  })
</script>

<style scoped lang = 'scss'>
  .system-info {
    .view-level-title{
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 500;
      line-height: 22px;
      color : #606266;
    }
  }
</style>
