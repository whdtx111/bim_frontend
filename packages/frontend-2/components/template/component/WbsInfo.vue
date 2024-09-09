<template>
  <div class = "wbs-info">
      <section class = "info-header flex items-center gap-4">
        <span class="info-header-title">选择末级部位查看</span>
        <ElCascader
          v-model="select.wbsCode"
          :options="select.options"
          :props="select.props"
          :show-all-levels = "false"
          size = "default"
          class = "w-[300px]"
          clearable
          @change = "handleWbsCodeChange"
        ></ElCascader>
        <span>更多详细信息可前往</span>
        <ElButton class = "flex items-center" type = "primary" size = "default" @click = "handleToWbsTab">
          <span>工程分解结构</span>
          <span class = "px-1">
            <el-icon class="inline-block"><Right /></el-icon>
          </span>
        </ElButton>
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
  import {Right} from '@element-plus/icons-vue'
  import {listToTree} from "~/lib/core/helpers/tree";
  import {useAppStore} from "~/lib/core/helpers/pinia";
  import {emit} from "~/lib/common/helpers/emitter";
  import {last} from 'lodash-es'
  import {FetchService} from "~/lib/server/fetch/service";

  const emits = defineEmits(['go-wbs-tab'])
  const appStore = useAppStore()
  const fetchService = new FetchService();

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
      {prop : 'elementId',label : '构件ID'},
      {prop : 'type',label : '类型'},
      {prop : 'name',label : '属性名称'},
      {prop : 'value',label : '属性值'},
      {prop : 'unit',label : '单位'},
      {prop : 'category',label : '类别'},
    ],
    data: [],
    loading: false
  })

  const handleSpanMethod = (params: any) => {
    const fields = ['wbsName','wbsCode','elementId','type']
    return spanMethod(params, fields, unref(table).data)
  }

  const handleToWbsTab = () => {
    emits('go-wbs-tab')
  }

  //合并单元格
  const spanMethod = ({row, column, rowIndex, columnIndex} : any,fields : any, tableData : any) => {
    const cellValue = row[column.property]
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    if (cellValue && fields.includes(column.property)) {
      const prevRow = tableData[rowIndex - 1]
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      let nextRow = tableData[rowIndex + 1]
      if (prevRow && prevRow[column.property] === cellValue) {
        return { rowspan: 0, colspan: 0 }
      } else {
        let countRowspan = 1
        if(column.property === 'type'){
          while (nextRow?.elementId === row?.elementId) {
            // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
            nextRow = tableData[++countRowspan + rowIndex]
          }
        }else {
          while (nextRow && nextRow[column.property] === cellValue) {
            // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
            nextRow = tableData[++countRowspan + rowIndex]
          }
        }

        if (countRowspan > 1) {
          return { rowspan: countRowspan, colspan: 1 }
        }
      }
    }
  }

  const handleWbsCodeChange = (wbsCodes : any = []) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const wbsCode : any = last(wbsCodes)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    handleGetListById(wbsCode)
  }
  const handleGetListById = async(wbsCode : string) => {
    try{
      if(!wbsCode) {
        table.value = {
          ...unref(table),
          data : []
        }
        return
      }
      table.value = {
        ...unref(table),
        loading : true
      }
      const {data : commitId} = await appStore.getResourceId()
      const {success,data} = await fetchService.get('/sp/revit/getPage03.do', {
        tempId : appStore.templateId,
        commitId,
        branchId : appStore.modelId,
        streamId : appStore.projectId,
        wbsCode
      }) as any
      if(success) {
        table.value = {
          ...unref(table),
          data
        }
      }else {
        table.value = {
          ...unref(table),
          data : []
        }
      }
    }finally {
      table.value = {
        ...unref(table),
        loading : false
      }
    }
  }

  const handleGetWbsTree = async () => {
    const wbsTree =  await appStore.getWbsTree()
    select.value = {
      ...unref(select),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      options : listToTree(wbsTree.filter((item:any)=>item.wbsLv !== '0'))
    }
  }

  const handleListenerTemplateChange = () => {
    emit.on('template-change', () => {
      const node : any = appStore.templateSelect
      if(node.type === 'template') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        handleGetWbsTree()
        handleWbsCodeChange([])
      }
    })
  }

  onMounted(()=>{
    handleListenerTemplateChange()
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
      background-color: #fff;
      &-title{
        font-weight: 600;
      }
    }
    .table {
      height: calc(100% - 60px);
    }
  }
</style>
