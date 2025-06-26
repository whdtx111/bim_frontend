<template>
  <section class = "step">
    <ElSteps
      :active="active"
      class="page-dialog-template-step"
      finish-status="success"
    >
      <ElStep v-for = "{title,nane} in stepList" :key = "name" :title="title" />
    </ElSteps>
  </section>
</template>

<script lang="ts" setup>
  defineProps({
    active : {
      type : Number,
      default : 0
    },
    stepList : {
      type : Array,
      default : () => {
        return [
          {title : '模板信息',name : 'templateInfo'},
          {title : '定义元数据',name : 'metaInfo'},
          {title : '挂接模型构件',name : 'elementWbsInfo'},
        ]
      }
    }
  })
</script>

<style scoped lang="scss">
  .step {
    width: 590px;
    :deep .el-step{
      &:nth-child(1){
        .el-step__title{
          position: absolute;
          left: -12px;
          top: 24px;
        }
      }
      &:nth-child(2){
        .el-step__title{
          position: absolute;
          left: -20px;
          top: 24px;
        }
      }
      &:nth-child(3){
        .el-step__title{
          position: absolute;
          left: -26px;
          top: 24px;
          width: 120px;
        }
      }
      &:nth-child(4){
        .el-step__title{
          position: absolute;
          left: -26px;
          top: 24px;
          width: 120px;
        }
      }
    }
  }
</style>
