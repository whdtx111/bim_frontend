<template>
<<<<<<< Updated upstream
    <div
    :class="`w-full absolute z-40 flex flex-row items-center bg-white px-2 top-14 left-0 h-10 rounded-b-md justify-between`"
    >
        <div class="flex flex-row items-center">
            <NuxtLink
                :to="home"
                class="flex items-center text-sm ml-2.5"
                active-class="text-primary font-bold"
            >
                <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
                    <div>项目列表</div>
                </div>
                <ElIcon class="mt-0.5"><ArrowRight /></ElIcon>
            </NuxtLink>
            <NuxtLink
                :to="link"
                class="flex items-center text-sm ml-2.5"
                active-class="text-primary font-bold"
            >
                <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
                    <div>{{ name }}</div>
                </div>
                <ElIcon class="mt-0.5"><ArrowRight /></ElIcon>
            </NuxtLink>
            <NuxtLink
                class="flex items-center text-sm ml-2.5"
                active-class="text-primary font-bold"
            >
                <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
                    <div>文件在线预览</div>
                </div>
            </NuxtLink>
=======
  <div
    :style="[styleComputed]"
    :class="`w-full absolute z-40 flex flex-row items-center bg-white px-2 top-16 left-0 h-10 rounded-md justify-between`"
  >
    <div class="flex flex-row items-center">
      <NuxtLink
        :to="home"
        class="flex items-center text-sm ml-2.5"
        active-class="text-primary font-bold"
      >
        <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
          <div>项目列表</div>
>>>>>>> Stashed changes
        </div>
        <ElIcon class="mt-0.5"><ArrowRight /></ElIcon>
      </NuxtLink>
      <NuxtLink
        :to="link"
        class="flex items-center text-sm ml-2.5"
        active-class="text-primary font-bold"
      >
        <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
          <div>{{ name }}</div>
        </div>
        <ElIcon class="mt-0.5"><ArrowRight /></ElIcon>
      </NuxtLink>
      <NuxtLink
        class="flex items-center text-sm ml-2.5"
        active-class="text-primary font-bold"
      >
        <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
          <div class="text-slate-500">文件在线预览</div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import {
  useInjectedViewerLoadedResources,
  useInjectedViewerInterfaceState
} from '~~/lib/viewer/composables/setup'
import {
  useCameraUtilities,
  useSectionBoxUtilities
} from '~~/lib/viewer/composables/ui'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const props = defineProps<{
  name: string
}>()

const route = useRoute()

const {
  ui: {
    categoryTreeWidth,
    tableHeight,
    treeData,
    isMeasure,
    isMoveEnabled,
    isPackEnabled,
    decomposeObjectIds
  },
  viewer: { instance }
} = useInjectedViewerState()

const {
  zoomExtentsOrSelection,
  toggleProjection,
  camera: { isOrthoProjection }
} = useCameraUtilities()

const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const { resourceItems } = useInjectedViewerLoadedResources()

const { toggleSectionBox, isSectionBoxEnabled } = useSectionBoxUtilities()

const link = computed(() => `/dacp/${route.params.id}`)
const home = computed(() => '/')
const tourStage = useTourStageState()

const styleComputed = computed(() => {
  if (tourStage.value.isMobileDevice || !tourStage.value.isStructure) {
    return {
      right: '0'
    }
  }
  const right = categoryTreeWidth.value + 12
  return {
    right: right < 0 ? 0 : right + 'px'
  }
})
</script>
<style scoped></style>
