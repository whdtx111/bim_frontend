<template>
    <div
    :class="`w-full absolute z-20 flex flex-row items-center bg-white px-2 top-16 left-0 h-10 rounded-md justify-between`"
    >
        <div class="flex flex-row items-center">
            <NuxtLink
                :to="'/'"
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
        </div>
            <!-- 左侧按钮 -->
        <div
            class="absolute z-40 flex h-screen flex-col space-y-2 bg-green-300/0 px-2 pt-[7.2rem]"
        >
          <ViewerControlsButtonToggle
                v-tippy="modelsShortcut"
                :active="activeControl === 'models'"
                @click="toggleActiveControl('models')"
            >
                <CubeIcon class="h-5 w-5" />
            </ViewerControlsButtonToggle>
        </div>
    </div>
</template>
<script setup lang="ts">
    import {
        onKeyboardShortcut,
        ModifierKeys,
        getKeyboardShortcutTitle
    } from '@speckle/ui-components'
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

    type ActiveControl =
  | 'none'
  | 'models'
  | 'explorer'
  | 'filters'
  | 'discussions'
  | 'tree'
  | 'isStructure'
  | 'showTable'
  | 'coloer'

    const props = defineProps<{
        name: string
    }>();

    const route = useRoute();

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

    const modelsShortcut = ref(
        `视图 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'm'])})`
    )

    const activeControl = ref<ActiveControl>('models')

    const toggleActiveControl = (control: ActiveControl) => {
        let type = 'none' as ActiveControl
        if (activeControl.value === control) {
            type = 'none'
        } else {
            type = control
        }
        activeControl.value = type
        isMeasure.value = false
    }

    const link = computed(() => `/dacp/${route.params.id}`)

</script>
<style scoped>

</style>