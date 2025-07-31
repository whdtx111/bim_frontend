<template>
  <div class="template-mix">
    <ElSplitter>
      <ElSplitterPanel collapsible :size="320" :min="320" class="left">
        <DataTemplateMixPanelLeft :model="model" />
      </ElSplitterPanel>
      <ElSplitterPanel :min="500" class="right" :resizable="false">
        <DataTemplateMixPanelRight
          v-if="!isEmpty(templateTree.currentNode)"
          :model="model"
          :project="projectPageResult"
        />
        <DataTemplateMixComponentsEmptyTemplate v-else />
      </ElSplitterPanel>
    </ElSplitter>
  </div>
</template>

<script lang="ts" setup>
import { ElSplitter, ElSplitterPanel } from 'element-plus'
import { useQuery } from '@vue/apollo-composable'
import { latestModelsQuery, projectPageQuery } from '~/lib/projects/graphql/queries'
import { Optional } from '@speckle/shared'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { isEmpty } from 'lodash-es'

const route: any = useRoute()
const projectId = computed(() => route.params.id as string)

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const { result: projectPageResult } = useQuery(
  projectPageQuery,
  () => ({
    id: projectId.value,
    token: (route.query.token as Optional<string>) || null
  }),
  () => ({
    // Custom error policy so that a failing invitedTeam resolver (due to access rights)
    // doesn't kill the entire query
    errorPolicy: 'all'
  })
)

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
    return { projectId: route.params.id + '' }
  }
)

const project = computed(() => projectPageResult.value?.project || null)
const model = computed(
  () =>
    baseResult.value?.project.models.items.filter(
      (item: any) => item.id === route.params.modelId
    )?.[0] || null
)
</script>

<style scoped lang="scss">
.template-mix {
  height: calc(100% - 56px);
  margin-top: 56px;
  :deep .el-splitter {
    background-color: #f2f4f7;
    .el-splitter-bar__collapse-icon {
      height: 32px;
      width: 32px;
      border: 1px solid #d0d5dd;
      box-shadow: 0 4px 12px 0 #0000001f;
      border-radius: 50%;
      left: 0;
      background-color: #fff;
      &:hover {
        background-color: var(--el-color-primary-light-9);
      }
      svg {
        width: 20px !important;
        height: 20px !important;
      }
    }
    .el-splitter-bar__horizontal-collapse-icon-end {
      left: 16px;
    }
    .el-splitter-bar__dragger {
      &:before {
        background-color: #d0d5dd;
        width: 1px;
      }
    }
    .left {
      background-color: #fff;
    }
    .right {
      display: flex;
      justify-content: center;
    }
  }
}
</style>
