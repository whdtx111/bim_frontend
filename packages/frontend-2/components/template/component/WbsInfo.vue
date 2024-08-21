<template>
  <div class = "wbs-info">
      <section class = "info-header flex items-center gap-4">
        <span class="info-header-title">选择末级部位查看</span>
        <ElCascader
          v-model="select.wbsCode"
          :options="select.options"
          :props="select.props"
          size = "default"
          class = "w-[300px]"
        ></ElCascader>
        <span>更多详细信息可前往</span>
        <ElButton type = "text" size = "default" @click = "handleToWbsTab">工程分解结构</ElButton>
        <span>查看</span>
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
  import {listToTreeWith} from "~/lib/core/helpers/tree";
  import {useAppStore} from "~/lib/core/helpers/pinia";
  import {spanMethod} from "~/lib/common/helpers/utils";

  const emits = defineEmits(['go-wbs-tab'])
  const appStore = useAppStore()

  const select : any = ref({
    wbsCode : '',
    options : [],
    props : {
      value : 'wbsCode',
      label : 'wbsName'
    }
  })

  const table: any = ref({
    columns : [
      {prop : 'wbsName',label : '位置分解'},
      {prop : 'wbsCode',label : '位置WBS编码'},
      {prop : 'value',label : '构建ID'},
      {prop : 'type',label : '类型'},
      {prop : 'name',label : '属性名称'},
      {prop : 'value',label : '属性值'},
      {prop : 'units',label : '单位'},
      {prop : 'category',label : '类别'},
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

  const handleToWbsTab = () => {
    emits('go-wbs-tab')
  }

  const handleGetWbsTree = async () => {
    const wbsTree =  await appStore.getAllElementWbsHandle()
    select.value = {
      ...unref(select),
      options : listToTreeWith(wbsTree)
    }
  }
  onMounted(()=>{
    handleGetWbsTree()
  })

  defineExpose({
    table
  })

</script>

<style scoped lang = 'scss'>
  .wbs-info {
    height: 100%;
    box-shadow: 0px 0px 12px 0px #0000001F;
    .info-header {
      border-top: 1px solid #D0D5DD;
      border-bottom: 1px solid #D0D5DD;
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 500;
      line-height: 22px;
      color: #606266;
      height : 60px;
      padding : 0 16px;
      &-title{

      }
    }
    .table {
      height: calc(100% - 60px);
    }
  }
</style>
