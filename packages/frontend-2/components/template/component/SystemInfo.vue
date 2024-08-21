<template>
  <div class="system-info">
    <section class="flex items-center gap-4 filter">
      <span class="view-level-title">选择层级查看</span>
      <span class="view-level">
         <el-segmented v-model="segment.active" :options="segment.options"/>
      </span>
    </section>
    <section class="table">
      <ElAutoResizer>
        <template #default="{ height }">
          <ElTable
            v-loading="table.loading"
            :data="table.data"
            class="w-full"
            :height="height"
            :span-method="handleSpanMethod"
            border
            show-overflow-tooltip
          >
            <ElTableColumn :prop="prop" :label="label" v-for = "({prop,label}) in table.columns" :key = "prop"/>
          </ElTable>
        </template>
      </ElAutoResizer>
    </section>
  </div>
</template>


<script lang="ts" setup>
import {spanMethod} from '~~/lib/common/helpers/utils'

const segment = ref({
  active: '1',
  options: [
    {label: '1-分部工程', value: '1'},
    {label: '2-子分部工程', value: '2'},
    {label: '3-分项工程', value: '3'},
    {label: '4-位置', value: '4'},
  ]
})
const table: any = ref({
  columns : [
    {prop : 'wbsName',label : '分部工程名称'},
    {prop : 'name',label : '属性名称'},
    {prop : 'value',label : '属性值'},
    {prop : 'units',label : '单位'},
    {prop : 'parameterType',label : '参数类型'},
  ],
  data: [
    {wbsName: '地基', name: '分布工程名称', value: 'A01', units: '/', parameterType: '系统专业参数'},
    {wbsName: '地基', name: '分布工程编号', value: '地基', units: '/', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: 'A02', units: '/', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: '', units: 'm3', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: '', units: 'm3', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: '', units: 'm3', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: '', units: 'm3', parameterType: '系统专业参数'},
    {wbsName: '基坑', name: '分布工程编号', value: '', units: 'm3', parameterType: '系统专业参数'},
  ],
  loading: false
})

const handleSpanMethod = (params: any) => {
  const fields = ['wbsName']
  return spanMethod(params, fields, unref(table).data)
}
defineExpose({
  table
})
</script>

<style scoped lang='scss'>
.system-info {
  height: 100%;
  box-shadow: 0px 0px 12px 0px #0000001F;
  .filter {
    border-top: 1px solid #D0D5DD;
    border-bottom: 1px solid #D0D5DD;
    height : 60px;
    padding : 0 16px;
  }

  .view-level {
    :deep .el-segmented {
      --el-segmented-item-selected-color: var(--el-text-color-primary);
      --el-segmented-item-selected-bg-color: #fff;
      --el-border-radius-base: 4px;
      height: 36px;
      background-color: #EAECF0;

      &__item {
        &.is-selected {
          color: var(--el-color-primary)
        }
      }
    }

    &-title {
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 500;
      line-height: 22px;
      color: #606266;
    }
  }

  .table {
    height: calc(100% - 60px);
  }
}
</style>
