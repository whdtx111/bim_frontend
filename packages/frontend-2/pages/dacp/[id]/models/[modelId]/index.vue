<template>
  <ViewerPostSetupWrapper>
    <div class="absolute top-0 left-0 w-screen h-screen">
      <!-- Nav -->
      <Portal to="navigation">
        <ViewerScope :state="state">
          <HeaderNavLink
            :to="`/projects/${project?.id}`"
            :name="project?.name"
          ></HeaderNavLink>
          <ViewerExplorerNavbarLink />
        </ViewerScope>
      </Portal>

      <!-- Note: commented out until we scope it properly. -->
      <!-- <Portal to="primary-actions">
      <div class="flex space-x-4">
        <FormButton :icon-left="ShareIcon">Share</FormButton>
      </div>
    </Portal> -->

      <ClientOnly>
        <!-- Tour host -->
        <div
          v-if="tourState.showTour"
          class="fixed w-full h-full flex justify-center items-center pointer-events-none z-[100]"
        >
          <TourOnboarding />
        </div>
        <!-- Viewer host -->
        <div class="special-gradient absolute w-screen h-screen z-10 overflow-visible">
          <ViewerBase />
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
          <ViewerControls class="z-20" />
        </Transition>
        <!-- Viewer Object Selection Info Display -->
        <!-- 右边弹窗 -->
        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-500"
        >
          <ViewerSelectionSidebar
            class="z-20"
            @open-data-template-info="handleOpenDataTemplateInfoDialog"
          />
        </Transition>
        <!-- Shows up when filters are applied for an easy return to normality -->
        <ViewerGlobalFilterReset class="z-20" />
      </ClientOnly>

      <!-- 底部表格 -->
      <ClientOnly>
        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-500"
        >
          <DacpTable v-if="tourState.isShowTable" />
          <DacpModelExcelTable v-else-if="tourState.isShowModelExcelTable" />
        </Transition>
      </ClientOnly>

      <!--数据模板属性信息-->
      <ClientOnly>
        <ViewerDataTemplatePropertyInfo ref="dataTemplatePropertyInfoRef" />
      </ClientOnly>
    </div>
  </ViewerPostSetupWrapper>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { useSetupViewer } from '~~/lib/viewer/composables/setup'
import { boardCastToServer } from '~~/lib/auth/services/ai'
import { useAppStore } from '~/lib/core/helpers/pinia'

const tourState = useTourStageState()
const navActive = useState('navActive')
definePageMeta({
  layout: 'viewer',
  middleware: ['require-valid-project'],
  pageTransition: false, // NOTE: transitions fuck viewer up
  layoutTransition: false,
  key: '/projects/:id/models/resources' // To prevent controls flickering on resource url param changes
})
const appStore = useAppStore()

const route = useRoute()
const projectId = computed(() => route.params.id as string)
const branchId = computed(() => {
  const matchModel = route.params.modelId
  return matchModel
})
const state = useSetupViewer({
  projectId
})

const {
  resources: {
    response: { project, resourceItems }
  }
} = state

const dataTemplatePropertyInfoRef = ref()

graphql(`
  fragment ModelPageProject on Project {
    id
    createdAt
    name
  }
`)
const informAiSever = async () => {
  const { data: commitId } = await appStore.getResourceId()
  try {
    boardCastToServer({
      branchId: branchId.value,
      commitId: commitId,
      streamId: projectId.value
    })
  } catch (err) {
    console.log(err)
  }
}

const handleOpenDataTemplateInfoDialog = (data) => {
  dataTemplatePropertyInfoRef.value.handleOpen(data)
}

onMounted(() => {
  navActive.value = 1
  informAiSever()
})
</script>
