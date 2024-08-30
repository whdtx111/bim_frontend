<template>
  <div class="system-info">
    <section class="flex items-center gap-4 filter">
      <span class="view-level-title">选择层级查看</span>
      <span class="view-level">
         <el-segmented v-model="segment.active" :options="segment.options" @change = "handleGetListById"/>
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
import {FetchService} from "~/lib/server/fetch/service";
import {useAppStore} from "~/lib/core/helpers/pinia";
import {emit} from "~/lib/common/helpers/emitter";

const appStore = useAppStore()
const fetchService = new FetchService();

const segment = ref({
  active: '',
  options: []
})
const table: any = ref({
  columns : [
    {prop : 'wbsName',label : '分部工程名称'},
    {prop : 'name',label : '属性名称'},
    {prop : 'value',label : '属性值'},
    {prop : 'unit',label : '单位'},
    {prop : 'dataType',label : '参数类型'},
  ],
  data: [],
  loading: false
})

const handleSpanMethod = (params: any) => {
  const fields = ['wbsName']
  return spanMethod(params, fields, unref(table).data)
}

const handleGetListById = async(wbsLv : string) => {
  try{
    table.value = {
      ...unref(table),
      loading : true
    }
    const {success,data} = await fetchService.get('/sp/revit/getPage02.do', {
      tempId : appStore.templateId,
      wbsLv
    })
    if(success) {
      debugger;
      table.value = {
        ...unref(table),
        data : data.sort((a, b) => a.wbsName.localeCompare(b.wbsName))
      }
    }
  }finally {
    table.value = {
      ...unref(table),
      loading : false
    }
  }
}

const handleGetWbsLvByWbsId = async (wbsId : string) => {
  const {success,data} = await fetchService.get('/sp/backend/getWbsLvByWbsId.do', {
    wbsId
  }) as any
  if(success) {
    const result =  data.filter((item:any)=>item.code !== '0').sort((a : string,b : string) => Number(a.code) - Number(b.code)) ?? []
    const [{code}] = result
    const options = result.map((item : any) => {
      return {
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
        label : `${item.code}-${item.nameCn}`,
        value : item.code
      }
    })
    segment.value = {
      ...unref(segment),
      active : code,
      options
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await handleGetListById(code)
  }
}

const handleListenerTemplateChange = () => {
  emit.on('template-change', () => {
    const node : any = appStore.templateSelect
    if(node.type === 'template') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      handleGetWbsLvByWbsId(node.wbsGroup)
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

<style scoped lang='scss'>
.system-info {
  height: 100%;
  box-shadow: 0px 0px 12px 0px #0000001F;
  .filter {
    border-top: 1px solid #D0D5DD;
    border-bottom: 1px solid #D0D5DD;
    height : 60px;
    padding : 0 16px;
    background-color: #fff;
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
