<template>
  <div>
    <!-- 左侧按钮 -->
    <div class="absolute z-20 flex h-screen flex-col bg-green-300/0 px-2 pt-[4.2rem]">
      <!-- 视图 -->
      <ViewerControlsButtonToggle
        v-tippy="modelsShortcut"
        :active="activeControl === 'models'"
        @click="toggleActiveControl('models')"
      >
        <CubeIcon class="h-5 w-5" />
      </ViewerControlsButtonToggle>
    </div>

    <div
      ref="scrollableControlsContainer"
      :class="`simple-scrollbar absolute z-20 mx-14 mt-[1.2rem] mb-4 w-72 overflow-y-auto px-[2px] top-12 transition ${
        activeControl !== 'none'
          ? 'translate-x-0 opacity-100'
          : '-translate-x-[100%] opacity-0'
      }`"
      :style="{
        maxHeight: maxHeight
      }"
    >
      <div v-show="activeControl === 'models'">
        <KeepAlive>
          <div :class="`ax-h-80 `">
            <ViewerResourcesList
              v-if="!enabled"
              class="pointer-events-auto"
              @loaded-more="scrollControlsToBottom"
              @close="activeControl = 'none'"
            />
            <ViewerCompareChangesPanel v-else @close="activeControl = 'none'" />
          </div>
        </KeepAlive>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { CubeIcon } from '@heroicons/vue/24/outline'
import { getKeyboardShortcutTitle, ModifierKeys } from '@speckle/ui-components'
import {
  useInjectedViewerInterfaceState,
  useInjectedViewerState
} from '~/lib/viewer/composables/setup'
import { useMixpanel } from '~/lib/core/composables/mp'

const {
  ui: { isMeasure },
  viewer: { instance }
} = useInjectedViewerState()

const {
  diff: { enabled }
} = useInjectedViewerInterfaceState()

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
  | 'collision'
  | 'modelFilter'
  | 'selectCollectiong'

const activeControl = ref<ActiveControl>('models')

const mp = useMixpanel()

const maxHeight = computed(() => {
  const offsetHeight = document.body.offsetHeight
  return offsetHeight - 90 + 'px'
})

watch(activeControl, (newVal) => {
  mp.track('Viewer Action', { type: 'action', name: 'controls-toggle', action: newVal })
})

const modelsShortcut = ref(
  `视图 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'm'])})`
)

const toggleActiveControl = (control: ActiveControl) => {
  let type = 'none' as ActiveControl
  if (activeControl.value === control) {
    type = 'none'
  } else {
    type = control
  }
  activeControl.value = type
  isMeasure.value = false
  instance.getRenderer().resetMaterials()
  instance.requestRender()
}

const scrollControlsToBottom = () => {
  // TODO: Currently this will scroll to the very bottom, which doesn't make sense when there are multiple models loaded
  // if (scrollableControlsContainer.value)
  //   scrollToBottom(scrollableControlsContainer.value)
}
</script>

<style scoped lang="scss"></style>
