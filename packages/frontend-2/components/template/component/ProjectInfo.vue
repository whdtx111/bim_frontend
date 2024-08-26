<template>
  <div class="project-info table">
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
  </div>
</template>

<script lang="ts" setup>
import {spanMethod} from "~/lib/common/helpers/utils";
import {FetchService} from "~/lib/server/fetch/service";

const { $eventBus } = useNuxtApp()

const fetchService = new FetchService();

const table: any = ref({
  data: [],
  columns : [
    {prop : 'category',label : '属性组'},
    {prop : 'name',label : '属性名称'},
    {prop : 'value',label : '属性值'},
    {prop : 'unit',label : '单位'},
    {prop : 'dataType',label : '参数类型'},
  ],
  loading: false
})
const handleSpanMethod = (params: any) => {
  const fields = ['category']
  return spanMethod(params, fields, unref(table).data)
}

const handleGetListById = async(tempId : string) => {
  try{
    table.value = {
      ...unref(table),
      loading : true
    }
    const {success,data} = await fetchService.get('/sp/library/getAllMetaData.do', {
      tempId
    })
    if(success) {
      table.value = {
        ...unref(table),
        data
      }
    }
  }finally {
    table.value = {
      ...unref(table),
      loading : false
    }
  }
}

const handleListenerTemplateChange = () => {
  ($eventBus as any).on('template-change', (node : any) => {
    if(node.type === 'template') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      handleGetListById(node.id)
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

<style scoped lang="scss">
.project-info {
  height: 100%;
  box-shadow: 0px 0px 12px 0px #0000001F;
}
</style>
