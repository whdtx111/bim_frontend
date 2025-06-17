<template>
  <div class = "panel-right">
    <section class = "header">
      <div class = "header-left">
        <div class = "template-info">
          <i class = "iconfont icon-document-color-copy"></i>
          <span class="name">{{currentTreeNodeData.name}}</span>
          <ElTag color = "primary">{{currentTreeNodeData.version}}</ElTag>
          <ElDivider direction="vertical"/>
        </div>
        <div class = "template-type">
          <ElTabs v-model="tabs.active">
            <ElTabPane
              v-for="{ name, label } in tabs.list"
              :key="name"
              :name="name"
              :label="label"
            ></ElTabPane>
          </ElTabs>
        </div>
      </div>
      <div class = "header-right">
        <div class = "toolbar"></div>
        <div class = "operate"></div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const {templateTree} = useDataTemplateMixStore()

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.currentNode.data ?? {})

const tabs = ref({
  active : '',
  list : []
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => currentTreeNodeData.value,(data) => {
  if(data.type === '1') {     //wbs类型
    tabs.value = {
      active: 'template',
      list: [
        {label : '数据交换模板',name : 'template'},
        {label : '工程分解结构',name : 'wbs'},
      ]
    }
  }
},{immediate : true})


</script>

<style scoped lang="scss">
  .panel-right {
    width : 100%;
    height : 100%;
    .header {
      height : 56px;
      border-bottom: 1px solid #D0D5DD;
      background-color: #fff;
      padding : 0 16px;
      display: flex;
      justify-content: space-between;
      &-left {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: inherit;
        .template-info{
          height: inherit;
          display: flex;
          align-items: center;
          gap : 8px;
          .iconfont{
            color : #3AC084;
            font-size: 28px;
          }
          .name {
            font-size: 20px;
            font-weight: 700;
          }
          .el-divider {
            height : 30px;
            border-left: 1px solid #D0D5DD;
          }
        }
        .template-type {
          height: inherit;
          display: flex;
          align-items: flex-end;
          :deep .el-tabs{
            &__header {
              margin-bottom: 0;
            }
          }
        }
      }
      &-right {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: inherit;
      }
    }
  }
</style>
