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
              <span>{{ row[column.property] }}</span>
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
import {cloneDeep} from "lodash-es";
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const {templateTree} = useDataTemplateMixStore()

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.currentNode.data ?? {})
const route = useRoute()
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

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => currentTreeNodeData.value,(data) => {
  handleGetListById()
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

      table.value = {
        ...unref(table),
        data : cloneDeep(projectInfoMetaData.concat(metaData)).map((item:any) => {
          item.value = unref(form)[item.value] || ''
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

defineExpose({
  table
})
</script>

<style scoped lang="scss">
.project-info {
  height: calc(100% - 34px);
  box-shadow: 0px 0px 12px 0px #0000001F;
}
</style>
