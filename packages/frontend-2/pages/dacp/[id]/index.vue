<template>
  <div>
    <div v-if="project">
      <ProjectsInviteBanner v-if="invite" :invite="invite" :show-stream-name="false" />
      <!-- Heading text w/ actions -->
      <ProjectPageHeaderNew :project="project" class="mb-8" />
      <div class="flex justify-between mb-4 sm:flex-row flex-wrap sm:space-y-0">
        <div
          class="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4 grow mt-3"
        >
          <FormButton
            color="card"
            :icon-left="
              gridOrList === GridListToggleValue.List ? Squares2X2Icon : Bars3Icon
            "
            v-tippy="'交换网格/卡片视图'"
            @click="switchView"
            class="font-semibold"
          >
            切换列表视图
          </FormButton>
          <FormButton
            class="font-semibold"
            color="card"
            :icon-left="CubeIcon"
            :to="allModelsRoute"
          >
            全部以3D方式查看
          </FormButton>
          <FormButton
            v-if="canContribute"
            class="rounded-br-[0.8rem] pl-2 text-base"
            :icon-left="PlusIcon"
            @click="showNewDialog = true"
          >
            新增模型
          </FormButton>
        </div>
        <FormTextInput
          v-model="search"
          class="mr-4 mt-3"
          name="模式搜索"
          :show-label="false"
          placeholder="搜索"
          :customIcon="MagnifyingGlassIcon"
          color="foundation"
          wrapper-classes="grow sm:w-32"
          :show-clear="search !== ''"
          @change="($event) => updateSearchImmediately($event.value)"
          @update:model-value="updateDebouncedSearch"
        ></FormTextInput>
      </div>
      <ProjectPageLatestItems
        :count="project.modelCount.totalCount"
        :title="title"
        :see-all-url="allProjectModelsRoute(project.id)"
        hide-heading-bottom-margin
        :hideFilters="true"
      >
        <template #default>
          <CommonLoadingBar :loading="showLoadingBar" class="my-2" />
          <ProjectPageModelsListView
            v-if="gridOrList === GridListToggleValue.List"
            :search="debouncedSearch"
            :project="project"
            disable-pagination
            @update:loading="queryLoading = $event"
            @clear-search=";(search = ''), updateSearchImmediately()"
          />
          <ProjectPageModelsCardView
            v-if="gridOrList === GridListToggleValue.Grid"
            :search="debouncedSearch"
            :project="project"
            disable-pagination
            @update:loading="queryLoading = $event"
            @clear-search=";(search = ''), updateSearchImmediately()"
          />
        </template>
      </ProjectPageLatestItems>
      <ProjectPageLatestItemsComments :gridOrList="gridOrList" :project="project" class="mt-8" />
    </div>
    <ProjectPageModelsNewDialog v-model:open="showNewDialog" :project-id="projectId" />
  </div>
</template>
<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable'
import { Optional } from '@speckle/shared'
import { graphql } from '~~/lib/common/generated/gql'
import { projectPageQuery } from '~~/lib/projects/graphql/queries'
import { useGeneralProjectPageUpdateTracking } from '~~/lib/projects/composables/projectPages'
import { SpeckleViewer } from '@speckle/shared'
import { allProjectModelsRoute, modelRoute } from '~~/lib/common/helpers/route'
import { CubeIcon } from '@heroicons/vue/24/outline'
import {
  Bars3Icon,
  Squares2X2Icon,
  PlusIcon,
  MagnifyingGlassIcon
} from '@heroicons/vue/24/solid'
import { GridListToggleValue } from '~~/lib/layout/helpers/components'
import { debounce } from 'lodash-es'
import { canModifyModels } from '~~/lib/projects/helpers/permissions'
import { useProjectPageItemViewType } from '~~/lib/projects/composables/projectPages'

graphql(`
  fragment ProjectPageProject on Project {
    id
    createdAt
    ...ProjectPageProjectHeader
    ...ProjectPageStatsBlockTeam
    ...ProjectPageTeamDialog
    ...ProjectPageStatsBlockVersions
    ...ProjectPageStatsBlockModels
    ...ProjectPageStatsBlockComments
    ...ProjectPageLatestItemsModels
    ...ProjectPageLatestItemsComments
  }
`)

definePageMeta({
  middleware: ['require-valid-project']
})

const search = ref('')
const debouncedSearch = ref('')
const showLoadingBar = ref(false)
const showNewDialog = ref(false)
const queryLoading = ref(false)
const title = ref('模型')

const gridOrList = ref(GridListToggleValue.Grid)

const route = useRoute()
const projectId = computed(() => route.params.id as string)
useGeneralProjectPageUpdateTracking({ projectId }, { notifyOnProjectUpdate: true })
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

const updateDebouncedSearch = debounce(() => {
  debouncedSearch.value = search.value.trim()
}, 500)

const updateSearchImmediately = (val?: string) => {
  updateDebouncedSearch.cancel()
  debouncedSearch.value = (val ?? search.value).trim()
}

const switchView = () => {
  const newVal =
    gridOrList.value === GridListToggleValue.Grid
      ? GridListToggleValue.List
      : GridListToggleValue.Grid
  gridOrList.value = newVal
}

const allModelsRoute = computed(() => {
  const resourceIdString = SpeckleViewer.ViewerRoute.resourceBuilder()
    .addAllModels()
    .toString()
  return modelRoute(projectId.value, resourceIdString)
})

const canContribute = computed(() =>
  canModifyModels(projectPageResult.value?.project as any)
)
const project = computed(() => projectPageResult.value?.project)
const invite = computed(() => projectPageResult.value?.projectInvite)

watch(search, (newVal) => {
  if (newVal) showLoadingBar.value = true
  else showLoadingBar.value = false
})

watch(queryLoading, (newVal) => (showLoadingBar.value = newVal))

</script>
