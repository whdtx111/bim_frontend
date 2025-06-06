<template>
  <div class="flex flex-row">
    <div class="flex-1">
      <slot />
      <div v-if="itemsCount" :class="cardClass">
        <!-- Decrementing z-index necessary for the actions menu to render correctly. Each card has its own stacking context because of the scale property -->
        <ProjectPageModelsCard
          v-for="(item, i) in items"
          :key="item.id"
          :model="item"
          :project="project"
          :show-actions="showActions"
          :show-versions="showVersions"
          :disable-default-link="disableDefaultLinks"
          :style="`z-index: ${items.length - i};`"
          @click="
            ($event) => {
              openBox(project, item)
            }
          "
        />
      </div>
      <template v-else-if="items.length === 0">
        <div class="flex flex-col justify-center items-center">
          <ElImage :src="FolderEmpty" class="w-[160px]" />
          <div>
            <span>{{ emptyDescription }}</span>
          </div>
        </div>
      </template>

      <!--      <ElEmpty v-else-if="items.length === 0" :description="emptyDescription" />-->
      <!-- <CommonEmptySearchState
          v-else-if="isFiltering && items.length === 0"
          @clear-search="() => $emit('clear-search')"
        /> -->
      <div v-else>
        <ProjectCardImportFileArea :project-id="project.id" class="h-36 col-span-4" />
      </div>
      <InfiniteLoading
        v-if="items?.length && !disablePagination"
        :settings="{ identifier: infiniteLoaderId }"
        @infinite="infiniteLoad"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  FormUsersSelectItemFragment,
  ProjectLatestModelsPaginationQueryVariables,
  ProjectPageLatestItemsModelsFragment
} from '~~/lib/common/generated/gql/graphql'
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import {
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import { Nullable, SourceAppDefinition } from '@speckle/shared'
import { InfiniteLoaderState } from '~~/lib/global/helpers/components'
import { modelRoute, modelVersionsRoute } from '~~/lib/common/helpers/route'
import FolderEmpty from '~/assets/images/folder-empty.png'

const emit = defineEmits<{
  (e: 'update:loading', v: boolean): void
  (e: 'model-clicked', v: any): void
  (e: 'clear-search'): void
}>()

const props = withDefaults(
  defineProps<{
    project: ProjectPageLatestItemsModelsFragment
    search?: string
    showActions?: boolean
    showVersions?: boolean
    disableDefaultLinks?: boolean
    excludedIds?: string[]
    excludeEmptyModels?: boolean
    disablePagination?: boolean
    sourceApps?: SourceAppDefinition[]
    contributors?: FormUsersSelectItemFragment[]
    emptyDescription: string
    type: string
  }>(),
  {
    showActions: true,
    showVersions: true
  }
)

const { $eventBus } = useNuxtApp()

const collapseContext = useCollapseContext().value

const logger = useLogger()
const areQueriesLoading = useQueryLoading()

const latestModelsQueryVariables = computed(
  (): ProjectLatestModelsPaginationQueryVariables => ({
    projectId: props.project.id,
    filter: {
      search: props.search || null,
      excludeIds: props.excludedIds || null,
      onlyWithVersions: !!props.excludeEmptyModels,
      sourceApps: props.sourceApps?.length
        ? props.sourceApps.map((a) => a.searchKey)
        : null,
      contributors: props.contributors?.length
        ? props.contributors.map((c) => c.id)
        : null
    }
  })
)

const infiniteLoaderId = ref('')

const isShowBox = ref<boolean>(false)

// Base query (all pending uploads + first page of models)
const {
  result: baseResult,
  variables: latestModelsVariables,
  onResult: onBaseResult
} = useQuery(latestModelsQuery, () => latestModelsQueryVariables.value)

// Pagination query
const {
  result: extraPagesResult,
  fetchMore: fetchMorePages,
  onResult: onExtraPagesResult
} = useQuery(
  latestModelsPaginationQuery,
  () => ({
    ...latestModelsQueryVariables.value,
    cursor: null as Nullable<string>
  }),
  () => ({ enabled: !props.disablePagination })
)

const isFiltering = computed(() => {
  const filter = latestModelsVariables.value?.filter
  if (filter?.contributors?.length) return true
  if (filter?.search?.length) return true
  if (filter?.sourceApps?.length) return true
  return false
})

const models = computed(() =>
  extraPagesResult.value
    ? extraPagesResult.value?.project?.models?.items || []
    : baseResult.value?.project?.models?.items || []
)
const pendingModels = computed(() =>
  isFiltering.value ? [] : baseResult.value?.project?.pendingImportedModels || []
)

// const items = computed(() =>
//   [...pendingModels.value, ...models.value].slice(
//     0,
//     props.disablePagination ? 16 : undefined
//   )
// )

const items = computed(() => {
  switch (props.type) {
    case 'model':
      return collapseContext.model
        ? [...pendingModels.value, ...models.value]
        : [...pendingModels.value, ...models.value].slice(0, 5)
    case 'drawing':
      return collapseContext.drawing
        ? [...pendingModels.value, ...models.value]
        : [...pendingModels.value, ...models.value].slice(0, 5)
    case 'document':
      return collapseContext.document
        ? [...pendingModels.value, ...models.value]
        : [...pendingModels.value, ...models.value].slice(0, 5)
  }
  return [...pendingModels.value, ...models.value].slice(
    0,
    props.disablePagination ? 16 : undefined
  )
})

console.log('items:', items)

const itemsCount = computed(() => items.value.length)
const moreToLoad = computed(
  () =>
    !baseResult.value?.project ||
    baseResult.value.project.models.items.length <
      baseResult.value.project.models.totalCount
)

const cardClass = computed(() =>
  isShowBox.value
    ? [
        'pt-2',
        'pl-1',
        'pr-5',
        'grid',
        'grid-cols-1',
        'md:grid-cols-2',
        'lg:grid-cols-3',
        'gap-3'
      ]
    : [
        'pt-2',
        'pl-1',
        'pr-5',
        'grid',
        'grid-cols-1',
        'md:grid-cols-3',
        'lg:grid-cols-5',
        'gap-3'
      ]
)

const infiniteLoad = async (state: InfiniteLoaderState) => {
  const cursor =
    extraPagesResult.value?.project?.models.cursor ||
    baseResult.value?.project?.models.cursor ||
    null
  if (!moreToLoad.value || !cursor) return state.complete()

  try {
    await fetchMorePages({
      variables: {
        cursor
      }
    })
  } catch (e) {
    state.error()
    return
  }

  state.loaded()
  if (!moreToLoad.value) {
    state.complete()
  }
}

const calculateLoaderId = () => {
  const vars = latestModelsQueryVariables.value
  const id = JSON.stringify(vars.filter)
  infiniteLoaderId.value = id
}

const openBox = (project: any, model: any) => {
  if (!project || !model) {
    return
  }
  /*if (!model.previewUrl) {
    return
  }*/
  isShowBox.value = true
  emit('model-clicked', { project, model })
  console.log('model:', model, 'project:', project)
}

watch(areQueriesLoading, (newVal) => {
  emit('update:loading', newVal)
})

onMounted(() => {
  // items.value = originItems;
  ;($eventBus as any).on('card-close', () => {
    if (props.type === 'model') {
      isShowBox.value = false
    }
  })
})

onBaseResult(calculateLoaderId)
onExtraPagesResult(calculateLoaderId)
</script>
