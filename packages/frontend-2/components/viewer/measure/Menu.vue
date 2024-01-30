<template>
  <Popover as="div" class="relative z-30">
    <PopoverButton v-slot="{ open }" as="template">
      <ViewerControlsButtonToggle flat secondary :active="open">
        <img
          v-show="!open"
          src="~~/assets/images/model/measure1.svg"
          class="h-4"
          alt="Projection"
          @click="setMeasure(true)"
        />
        <img
          v-show="open"
          src="~~/assets/images/model/measure2.svg"
          class="h-4"
          alt="Projection"
          @click="setMeasure(false)"
        />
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
        style="transform: translate(-50%, 0%)"
        class="w-80 bg-white absolute translate-x-0 bottom-20 max-h-64 simple-scrollbar overflow-y-auto outline outline-2 outline-primary-muted rounded-lg shadow-lg overflow-hidden flex flex-col divide-y divide-slate-200"
      >
        <div class="">
          <el-form label-width="80px" class="pt-2">
            <el-form-item label="测量类型">
              <el-radio-group
                v-model="radioValue"
                class=""
                @change="setMeasurementOptions"
              >
                <el-radio label="1">点到点</el-radio>
                <el-radio label="2">面到面</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="捕捉对象" >
              <ElCheckbox
                v-model="vertexSnap"
                label="对齐到顶点"
                @change="setMeasurementOptions"
              />
            </el-form-item>
            <el-form-item label="单位">
              <el-select
                v-model="units"
                filterable
                placeholder="请选择"
                size="small"
                :teleported="false"
                @change="setMeasurementOptions"
              >
                <el-option
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="精确度">
              <div class="flex items-center">
                <input
                  id="intensity"
                  v-model="precision"
                  class="h-2 mr-2 w-44"
                  type="range"
                  name="强度"
                  min="1"
                  max="5"
                  step="1"
                  @change="setMeasurementOptions"
                />
                <div class="ml-2 mt-1">{{ precision }}</div>
              </div>
            </el-form-item>
          </el-form>
        </div>
        <div class="p-1.5 text-sm text-red-400 hover:text-red-300" @click="removeMeasurement">
          删除
        </div>
      </PopoverPanel>
    </Transition>
  </Popover>
</template>
<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { useMixpanel } from '~~/lib/core/composables/mp'
// import { ChevronUpDownIcon } from '@heroicons/vue/24/outline'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'

const options = [
  {
    label: '米（m）',
    value: 'm'
  }
]

const {
  ui: { explodeFactor },
  viewer: { instance }
} = useInjectedViewerState()

const visible = ref(false)
const radioValue = ref('1')
const vertexSnap = ref(true)
const units = ref('m')
const precision = ref(3)

const mp = useMixpanel()
watch(explodeFactor, (val) => {
  mp.track('Viewer Action', { type: 'action', name: 'explode', value: val })
})

const setMeasurementOptions = () => {
  const options = {
    visible: true,
    type: radioValue.value,
    vertexSnap: vertexSnap.value,
    units: units.value,
    precision: precision.value
  }
  instance.measurements.enabled = true
  console.log(options)

  instance.setMeasurementOptions(options)
}

const setMeasure = (value) => {
  instance.measurements.enabled = value
}

const removeMeasurement = () => {
  instance.removeMeasurement()
}
</script>

<style scoped>
@import '~~/assets/css/public.css';

:deep() {
  .el-form-item__label {
    color: #94a3b8;
    font-size: 0.875rem;
    line-height: 1.25rem;
    margin-right: 8px;
  }
  .el-form-item {
    margin-bottom: 10px;
  }
}
</style>
