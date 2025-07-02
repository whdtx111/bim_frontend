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
          <ElTableColumn
            v-for="{ prop, label } in table.columns"
            :prop="prop"
            :label="label"
            :key="prop"
          >
            <template #default="{ row, column }">
              <span>{{ row[column.property] }}</span>
            </template>
          </ElTableColumn>
        </ElTable>
      </template>
    </ElAutoResizer>
  </div>
</template>

<script lang="ts" setup>
import { spanMethod } from '~/lib/common/helpers/utils'
import { cloneDeep } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { useQuery } from '@vue/apollo-composable'
import { projectPageQuery } from '~/lib/projects/graphql/queries'
import { Optional } from '@speckle/shared'

const { templateTree } = useDataTemplateMixStore()

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.currentNode.data ?? {})
const route = useRoute()

const form = ref({})
const table: any = ref({
  data: [],
  columns: [
    { prop: 'group', label: '属性组' },
    { prop: 'name', label: '属性名称' },
    { prop: 'value', label: '属性值' },
    { prop: 'unit', label: '单位' },
    { prop: 'type', label: '参数类型' }
  ],
  loading: false
})

const projectInfo: any = computed(() => projectPageResult.value?.project)

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value,
  () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    handleGetList()
  }
)

const handleSpanMethod = (params: any) => {
  const fields = ['group']
  return spanMethod(params, fields, unref(table).data)
}

const handleGetList = () => {
  try {
    const { detail } = currentTreeNodeData.value
    table.value = {
      ...unref(table),
      loading: true
    }
    form.value = {
      ...unref(form),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ...JSON.parse(detail ?? '{}'),
      ...(projectInfo.value.description
        ? // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          JSON.parse(projectInfo.value.description)
        : {})
    }
    const projectInfoMetaData = templateTree.projectInfoMetaData.map((item: any) => {
      item.group = '项目信息-基本信息'
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return item
    })
    const templateMetaData = templateTree.templateMetaData.map((item: any) => {
      item.group = '标识属性-元数据'
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return item
    })
    table.value = {
      ...unref(table),
      data: cloneDeep(projectInfoMetaData.concat(templateMetaData)).map((item: any) => {
        item.value = unref(form)[item.value] || ''
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return item
      })
    }
  } finally {
    table.value = {
      ...unref(table),
      loading: false
    }
  }
}

const { result: projectPageResult } = useQuery(
  projectPageQuery,
  () => ({
    id: route.params.id,
    token: (route.query.token as Optional<string>) || null
  }),
  () => ({
    // Custom error policy so that a failing invitedTeam resolver (due to access rights)
    // doesn't kill the entire query
    errorPolicy: 'all'
  })
)

onMounted(() => {
  handleGetList()
})

defineExpose({
  table
})
</script>

<style scoped lang="scss">
.project-info {
  height: calc(100% - 34px);
  box-shadow: 0px 0px 12px 0px #0000001f;
}
</style>
