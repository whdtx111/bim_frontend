<template>
  <Popover as="div" class="relative z-30">
    <PopoverButton v-slot="{ open }" as="template">
      <ViewerControlsButtonToggle flat :active="open" @click="beClicked()">
        <i class="iconfont icon-bar-guangzhao" />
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
        class="absolute translate-x-0 bottom-14 p-2 bg-foundation max-h-64 simple-scrollbar overflow-y-auto outline outline-2 outline-primary-muted rounded-lg shadow-lg overflow-hidden flex flex-col space-y-2"
      >
        <div class="flex items-center space-x-1">
          <input
            id="intensity"
            v-model="intensity"
            class="h-2 mr-2"
            type="range"
            name="强度"
            min="1"
            max="10"
            step="0.05"
          />
          <label class="text-sm text-foreground-2 w-7" for="intensity">强度</label>
        </div>
        <div class="flex items-center space-x-1">
          <input
            id="elevation"
            v-model="elevation"
            class="h-2 mr-2"
            type="range"
            name="高度"
            min="0"
            :max="Math.PI"
            step="0.05"
          />
          <label class="text-sm text-foreground-2" for="elevation">高度</label>
        </div>
        <div class="flex items-center space-x-1">
          <input
            id="azimuth"
            v-model="azimuth"
            class="h-2 mr-2"
            type="range"
            name="方位"
            :min="-Math.PI * 0.5"
            :max="Math.PI * 0.5"
            step="0.05"
          />
          <label class="text-sm text-foreground-2" for="azimuth">方位</label>
        </div>
        <div class="flex items-center space-x-1">
          <input
            id="indirect"
            v-model="indirectLightIntensity"
            class="h-2 mr-2"
            type="range"
            name="环绕"
            min="0"
            max="5"
            step="0.05"
          />
          <label class="text-sm text-foreground-2" for="indirect">环绕</label>
        </div>
      </PopoverPanel>
    </Transition>
  </Popover>
</template>
<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { SunLightConfiguration } from '@speckle/viewer'
import { SunIcon } from '@heroicons/vue/24/outline'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { debounce } from 'lodash-es'

const mp = useMixpanel()
const debounceTrackLightConfigChange = debounce(() => {
  mp.track('Viewer Action', {
    type: 'action',
    name: 'light-config-change'
  })
}, 1000)

const createLightConfigComputed = <K extends keyof SunLightConfiguration>(key: K) =>
  computed({
    get: () => lightConfig.value[key],
    set: (newVal) => {
      lightConfig.value = {
        ...lightConfig.value,
        [key]: newVal
      }
      debounceTrackLightConfigChange()
    }
  })

const {
  ui: { isMeasure, lightConfig }
} = useInjectedViewerState()

const beClicked = () => {
  isMeasure.value = false
}

const intensity = createLightConfigComputed('intensity')
const elevation = createLightConfigComputed('elevation')
const azimuth = createLightConfigComputed('azimuth')
const indirectLightIntensity = createLightConfigComputed('indirectLightIntensity')
</script>
