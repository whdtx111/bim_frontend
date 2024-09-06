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
import {useAppStore} from "~/lib/core/helpers/pinia";
import {emit} from "~/lib/common/helpers/emitter";
import {useQuery} from "@vue/apollo-composable";
import {projectPageQuery} from "~/lib/projects/graphql/queries";
import {Optional} from "@speckle/shared";
import {useGeneralProjectPageUpdateTracking} from "~/lib/projects/composables/projectPages";
import {cloneDeep} from "lodash-es";

const appStore = useAppStore()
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

const projectInfo = computed(() => projectPageResult.value?.project)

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
        ...JSON.parse(data ?? '{}'),
        ...(projectInfo.value.description ? JSON.parse(projectInfo.value.description) : {})
      }
      const projectInfoMetaData = appStore.projectInfoMetaData.map((item: any) => {
        item.group = '项目信息-基本信息'
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return item
      })
      const metaData = appStore.metaData.map((item: any) => {
        item.group = '标识属性-元数据'
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return item
      })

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

const handleListenerTemplateChange = () => {
  emit.on('template-change', () => {
    const node: any = appStore.templateSelect
    if (node.type === 'template') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      handleGetListById(node.id)
    }
  })
}


const { result: projectPageResult } = useQuery(
  projectPageQuery,
  () => ({
    id: appStore.projectId,
    token: (route.query.token as Optional<string>) || null
  }),
  () => ({
    // Custom error policy so that a failing invitedTeam resolver (due to access rights)
    // doesn't kill the entire query
    errorPolicy: 'all'
  })
)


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
