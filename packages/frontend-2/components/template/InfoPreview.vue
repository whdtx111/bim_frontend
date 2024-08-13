<template>
  <div class = "info-preview">
    <el-tabs v-model = "tab.active"  type="border-card">
      <el-tab-pane :key = "name" :name = 'name' :label = "label" v-for = "{name,label} in tab.list"></el-tab-pane>
    </el-tabs>
    <section class = "content">
      <TemplateComponentProjectInfo v-show = "tab.active === 'projectInfo'"/>
      <TemplateComponentSystemInfo v-show = "tab.active === 'systemInfo'"></TemplateComponentSystemInfo>
    </section>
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
  @mixin tab-content {
    content: '';
    position: absolute;
    top: 0;
    left: -5px;
    right: 0;
    bottom: 0;
    z-index: 1;
    background-color:#fff;
    box-shadow: 0px -2px 4px 0px rgba(0, 0, 0, 0.1) inset;
    border: 1px solid var(---8, rgba(208, 213, 221, 1));
    transform: skew(17deg);
  }
  .info-preview {
    width: 100%;
    height: 100%;
    padding : 12px;
    :deep .el-tabs {
      background-color : transparent;
      border:none;
      &__header{
        border: none;
        background: transparent;
      }
      &__content {
        display: none;
        height : 0
      }
      &__item{
        /*clip-path: polygon(0 0, 111px 0, 160px 200px, 0 200px);*/
        border: 1px solid rgba(208, 213, 221, 1);
        background: rgba(245, 247, 250, 1);
        box-shadow: 0px -2px 4px 0px rgba(0, 0, 0, 0.1) inset;
        height : 36px;
        &:first-child{
          clip-path: polygon(0 0, 86px 0, 160px 200px, 0 200px);
        }
        &:nth-child(2){
          width :120px;
          &::before{
            content: '系统专业信息';
            z-index: 2;
            position: absolute;
            left: 12px;
          }
          &::after{
            @include tab-content
          }
        }
        &:nth-child(3){
          width :100px;
          border : none;
          background: transparent !important;
          box-shadow: none !important;
          &::before{
            content: '构件信息';
            z-index: 2;
            position: absolute;
          }
          &::after{
            @include tab-content
          }
        }
        &.is-active{
          background: linear-gradient(180deg, #D6E4FF 0%, #FFFFFF 100%);
          &::after{
            background: linear-gradient(180deg, #D6E4FF 0%, #FFFFFF 100%);
          }
        }
      }
    }
    .content{
      height: calc(100% - 36px);
    }
  }
</style>
