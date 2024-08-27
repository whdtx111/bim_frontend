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
          <ElTableColumn v-for="({prop,label}) in table.columns" :prop="prop" :label="label" :key="prop">
            <template #default="{row,column}">
              <span v-if="column.property === 'value'">{{ form[row[column.property]] }}</span>
              <span v-else>{{ row[column.property] }}</span>
            </template>
          </ElTableColumn>
        </ElTable>
      </template>
    </ElAutoResizer>
  </div>
</template>

<script lang="ts" setup>
import {spanMethod} from "~/lib/common/helpers/utils";
import {FetchService} from "~/lib/server/fetch/service";
import {useAppStore} from "~/lib/core/helpers/pinia";
import {emit} from "~/lib/common/helpers/emitter";

const appStore = useAppStore()
const fetchService = new FetchService();

const form = ref({})
const table: any = ref({
  data: [],
  columns: [
    {prop: 'group', label: '属性组'},
    {prop: 'name', label: '属性名称'},
    {prop: 'value', label: '属性值'},
    {prop: 'unit', label: '单位'},
    {prop: 'type', label: '参数类型'},
  ],
  loading: false
})
const handleSpanMethod = (params: any) => {
  const fields = ['group']
  return spanMethod(params, fields, unref(table).data)
}

const handleGetListById = async (tempId: string) => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    const {success, data} = await fetchService.get('/sp/template/getAllMetaData.do', {
      tempId
    }) as any
    if (success) {
      form.value = {
        ...unref(form),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        ...JSON.parse(data ?? '{}')
      }
      table.value = {
        ...unref(table),
        data: appStore.metaData.map((item: any) => {
          item.group = '元数据'
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return item
        })
      }
    }
  } finally {
    table.value = {
      ...unref(table),
      loading: false
    }
  }
}

const handleListenerTemplateChange = () => {
  emit.on('template-change', () => {
    const node: any = appStore.templateSelect
    if (node.type === 'template') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      handleGetListById(node.id)
    }
  })
}

onMounted(() => {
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
