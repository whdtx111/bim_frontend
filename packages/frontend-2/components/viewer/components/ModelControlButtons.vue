<template>
  <!-- 底部按钮组 -->
  <div :class="`absolute -translate-x-1/2 z-20 control-button`">
    <!-- Standard viewer controls -->
    <ViewerControlsButtonGroup>
      <!-- Zoom extents -->
      <ViewerControlsButtonToggle
        v-tippy="zoomExtentsShortcut"
        flat
        secondary
        @click="trackAndzoomExtentsOrSelection()"
      >
        <ArrowsPointingOutIcon class="h-4 w-4 mt-2" />
      </ViewerControlsButtonToggle>

      <!-- Projection type -->
      <!-- TODO (Question for fabs): How to persist state between page navigation? e.g., swap to iso mode, move out, move back, iso mode is still on in viewer but not in ui -->
      <ViewerControlsButtonToggle
        v-tippy="projectionShortcut"
        flat
        secondary
        :active="!isOrthoProjection"
        @click="trackAndtoggleProjection()"
      >
        <!-- <IconPerspective v-if="isOrthoProjection" class="h-4 w-4" /> -->
        <!-- <IconPerspectiveMore class="h-4 w-4" /> -->
        <img
          v-if="!isOrthoProjection"
          src="~~/assets/images/model/Projection1.svg"
          class="h-4"
          alt="Projection"
        />
        <img
          v-else
          src="~~/assets/images/model/Projection2.svg"
          class="h-4"
          alt="Projection"
        />
      </ViewerControlsButtonToggle>

      <!-- Section Box -->
      <ViewerControlsButtonToggle
        v-tippy="sectionBoxShortcut"
        flat
        secondary
        :active="isSectionBoxEnabled"
        @click="sectionBoxClick()"
      >
        <ScissorsIcon class="h-5 w-5" />
      </ViewerControlsButtonToggle>

      <!-- 移动 -->
      <ViewerControlsButtonToggle
        v-tippy="movingBoxShortcut"
        flat
        secondary
        :active="isMoveEnabled"
        @click="toggleMove()"
      >
        <img
          v-show="!isMoveEnabled"
          src="~~/assets/images/model/moving1.svg"
          class="h-4"
          alt="Projection"
        />
        <img
          v-show="isMoveEnabled"
          src="~~/assets/images/model/moving2.svg"
          class="h-4"
          alt="Projection"
        />
      </ViewerControlsButtonToggle>

      <ViewerControlsButtonToggle
        v-tippy="onlyWeldhortcut"
        flat
        secondary
        :active="isOnlyWeld"
        @click="toggleWeld()"
      >
        <img
          v-show="!isOnlyWeld"
          src="~~/assets/images/model/onlyWeld1.svg"
          class="h-4"
          alt="Projection"
        />
        <img
          v-show="isOnlyWeld"
          src="~~/assets/images/model/onlyWeld2.svg"
          class="h-4"
          alt="Projection"
        />
      </ViewerControlsButtonToggle>

      <ViewerControlsButtonToggle
        v-tippy="isBoxSelecthortcut"
        flat
        secondary
        :active="store.isBoxSelect"
        @click="toggleBoxSelect()"
      >
        <img
          v-show="!store.isBoxSelect"
          src="~~/assets/images/model/isBoxSelect2.svg"
          class="h-4"
          alt="Projection"
        />
        <img
          v-show="store.isBoxSelect"
          src="~~/assets/images/model/isBoxSelect1.svg"
          class="h-4"
          alt="Projection"
        />
      </ViewerControlsButtonToggle>

      <!-- 装箱 -->
      <!-- <ViewerControlsButtonToggle
        v-tippy="rectPackShortcut"
        flat
        secondary
        :active="isPackEnabled"
        @click="togglePack()"
      >
        <img
          v-show="!isPackEnabled"
          src="~~/assets/images/model/pack1.svg"
          alt="Projection"
        />
        <img
          v-show="isPackEnabled"
          src="~~/assets/images/model/pack2.svg"
          alt="Projection"
        />
      </ViewerControlsButtonToggle> -->

      <!-- Views -->
      <ViewerViewsMenu v-tippy="'摄像机'" />

      <!-- Settings -->
      <!-- <ViewerSettingsMenu v-tippy="'设置'" /> -->
      <!-- 开启/关闭评论 -->
      <!-- <div
        class="w-10 h-10 flex items-center justify-center rounded-full mr-2 cursor-pointer bg-blue-500"
        @click="setReview"
      >
        <ElIcon v-show="!tourStage.isReview" color="#ffffff">
          <Comment />
        </ElIcon>
        <ElIcon v-show="tourStage.isReview" color="#ffffff">
          <CloseBold />
        </ElIcon>
      </div> -->
    </ViewerControlsButtonGroup>
  </div>
</template>

<script lang="ts" setup>
import { ArrowsPointingOutIcon, ScissorsIcon } from '@heroicons/vue/24/outline'
import {
  getKeyboardShortcutTitle,
  ModifierKeys,
  onKeyboardShortcut
} from '@speckle/ui-components'
import { useCameraUtilities, useSectionBoxUtilities } from '~/lib/viewer/composables/ui'
import { useMixpanel } from '~/lib/core/composables/mp'
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { useAppStore } from '~~/lib/core/helpers/pinia'
const store = useAppStore()

const {
  zoomExtentsOrSelection,
  toggleProjection,
  camera: { isOrthoProjection }
} = useCameraUtilities()

const {
  ui: { isOnlyWeld, isMeasure, isMoveEnabled, isPackEnabled, decomposeObjectIds },
  viewer: { instance }
} = useInjectedViewerState()

const tourStage = useTourStageState()

const { toggleSectionBox, isSectionBoxEnabled } = useSectionBoxUtilities()

const mp = useMixpanel()

watch(isSectionBoxEnabled, (val) => {
  mp.track('Viewer Action', {
    type: 'action',
    name: 'section-box',
    status: val
  })
})

const zoomExtentsShortcut = ref(
  `缩放 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'Space'])})`
)
const projectionShortcut = ref(
  `正交视角 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'p'])})`
)
const sectionBoxShortcut = ref(
  `剖切 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'b'])})`
)

const rectPackShortcut = ref(`装箱开关`)

const movingBoxShortcut = ref(`移动开关`)

const onlyWeldhortcut = ref(`仅看焊缝`)
const isBoxSelecthortcut = ref(`框选`)

const trackAndzoomExtentsOrSelection = () => {
  zoomExtentsOrSelection()
  mp.track('Viewer Action', { type: 'action', name: 'zoom', source: 'button' })
}

onKeyboardShortcut([ModifierKeys.AltOrOpt], 'b', () => {
  sectionBoxClick()
})

const toggleBoxSelect = () => {
  store.isBoxSelect = !store.isBoxSelect
}

const toggleWeld = () => {
  isOnlyWeld.value = !isOnlyWeld.value
  emit.emit(MessageType.ISOLATE_WELD, isOnlyWeld.value)
}

const toggleMove = () => {
  isMoveEnabled.value = !isMoveEnabled.value
  instance.selection.toggleGizmo(isMoveEnabled.value)
  isMeasure.value = false
}

const togglePack = () => {
  if (isPackEnabled.value) {
    instance.categorize.compose()
    isPackEnabled.value = false
  } else {
    instance.categorize.decompose(decomposeObjectIds.value['all'])
    isPackEnabled.value = true
  }
}

const trackAndtoggleProjection = () => {
  toggleProjection()
  mp.track('Viewer Action', {
    type: 'action',
    name: 'camera',
    camera: isOrthoProjection ? 'ortho' : 'perspective'
  })
}

const sectionBoxClick = () => {
  toggleSectionBox()
  isMeasure.value = false
}

const setReview = () => {
  tourStage.value.isReview = !tourStage.value.isReview
}
</script>

<style scoped lang="scss">
.control-button {
  bottom: 4%;
  left: 50%;
}
</style>
