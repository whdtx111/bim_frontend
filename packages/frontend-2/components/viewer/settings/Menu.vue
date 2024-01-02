<template>
  <Popover as="div" class="relative z-30">
    <PopoverButton v-slot="{ open }" as="template">
      <ViewerControlsButtonToggle flat secondary :active="open">
        <CogIcon class="w-5 h-5" />
      </ViewerControlsButtonToggle>
    </PopoverButton>
    <Transition
      enter-active-class="transform ease-out duration-300 transition"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <PopoverPanel
        class="absolute translate-x-0 right-0 bottom-20 p-2 bg-foundation max-h-64 simple-scrollbar overflow-y-auto outline outline-2 outline-primary-muted rounded-lg shadow-lg overflow-hidden flex flex-col space-y-2"
      >
        <div class="text-sm text-foreground-2 text-left">本地设置</div>
        <div class="flex items-center space-x-2 w-44">
          <span class="text-xs text-left">防止相机进入模型下方</span>
          <FormButton
            size="xs"
            :outlined="!localViewerSettings.turntableMode"
            @click="toggleTurntableMode()"
          >
            {{ localViewerSettings.turntableMode ? 'ON' : 'OFF' }}
          </FormButton>
        </div>
        <div class="text-sm text-foreground-2 text-left">调试用</div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="decomposeAll()">录入全objid</FormButton>
        </div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="decomposeFamily()">
            录入[faimly]objid
          </FormButton>
        </div>
      </PopoverPanel>
    </Transition>
  </Popover>
</template>
<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { CogIcon } from '@heroicons/vue/24/outline'
import { useSynchronizedCookie } from '~~/lib/common/composables/reactiveCookie'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { CameraController } from '@speckle/viewer'

const {
  ui: { decomposeObjectIds }
} = useInjectedViewerState()
type ViewerUserSettings = {
  turntableMode: boolean
}

const localViewerSettings = useSynchronizedCookie<ViewerUserSettings>(
  `localViewerSettings`,
  {
    default: () => {
      return { turntableMode: false }
    }
  }
)

const { instance } = useInjectedViewer()

const setViewerCameraHandlerControlsMaxPolarAngle = (angle: number) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  instance.getExtension(CameraController).controls.maxPolarAngle = angle
}

const toggleTurntableMode = () => {
  localViewerSettings.value = {
    ...localViewerSettings.value,
    turntableMode: !localViewerSettings.value.turntableMode
  }
  if (localViewerSettings.value.turntableMode) {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI / 2)
  } else {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI)
  }
}

const decomposeAll = () => {
  console.log(decomposeObjectIds.value['all'])
  instance.categorize.decompose(decomposeObjectIds.value['all'])
}
const decomposeFamily = () => {
  console.log(decomposeObjectIds.value['family'])
  instance.categorize.decompose(decomposeObjectIds.value['family'])
}

onMounted(() => {
  if (localViewerSettings.value.turntableMode) {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI / 2)
  } else {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI)
  }
})
</script>
