<template>
  <ViewerPostSetupWrapper>
    <div class="absolute top-0 left-0 w-screen h-screen">
      <ClientOnly>
        <!-- Viewer host -->
        <div class="special-gradient absolute w-screen h-screen z-10 overflow-visible">
          <ViewerBasePad
            :weld-checked-data="weldCheckedData"
            @label-click="handleLabelClick"
          />
          <Transition
            enter-from-class="opacity-0"
            enter-active-class="transition duration-1000"
          >
            <ViewerAnchoredPoints />
          </Transition>
        </div>

        <!-- Global loading bar -->
        <ViewerLoadingBar class="z-20" />

        <!-- Sidebar sketches -->

        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerControlsPad class="z-20" />
        </Transition>

        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerComponentsModelControlButtons class="z-20" />
        </Transition>

        <!-- Sidebar tree -->
        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerComponentsModelTree
            ref="modelTreeRef"
            class="z-20"
            @get-weld-checked-data="handleGetWeldCheckedData"
          />
        </Transition>

        <!-- 统计 -->
        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerComponentsModelStateStatistic class="z-20" />
        </Transition>

        <!-- Shows up when filters are applied for an easy return to normality -->
        <ViewerGlobalFilterReset class="z-20" />
      </ClientOnly>
    </div>
  </ViewerPostSetupWrapper>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { useSetupViewer } from '~~/lib/viewer/composables/setup'
import { useQuery } from '@vue/apollo-composable'
import { latestModelsQuery, projectPageQuery } from '~/lib/projects/graphql/queries'
import { Optional } from '@speckle/shared'
import { useAppStore } from '~/lib/core/helpers/pinia'

definePageMeta({
  layout: 'viewer',
  middleware: ['require-valid-project'],
  pageTransition: false, // NOTE: transitions fuck viewer up
  layoutTransition: false,
  key: '/projects/:id/models/resources' // To prevent controls flickering on resource url param changes
})

const tourState = useTourStageState()
const navActive = useState('navActive')

const appStore = useAppStore()
const route = useRoute()
const projectId = computed(() => route.params.id as string)
const state = useSetupViewer({
  projectId
})

const modelTreeRef = ref()
const weldCheckedData = ref([])

graphql(`
  fragment ModelPageProject on Project {
    id
    createdAt
    name
  }
`)

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
  }
)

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

const project = computed(() => projectPageResult.value?.project || null)
const model = computed(
  () =>
    baseResult.value?.project.models.items.filter(
      (item: any) => item.id === route.params.modelId
    )?.[0] || null
)

watch(
  () => project,
  (data) => {
    appStore.$patch((state) => {
      state.projectInfo = data
    })
  },
  { immediate: true }
)

watch(
  () => model,
  (data) => {
    appStore.$patch((state) => {
      state.modelInfo = data
    })
  },
  { immediate: true }
)

const handleGetWeldCheckedData = (data: any) => {
  weldCheckedData.value = data
}

const handleLabelClick = (data: any) => {
  modelTreeRef.value.handleOpen(data)
}

onMounted(() => {
  navActive.value = 1
})
</script>
