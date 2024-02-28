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
          <ElForm label-width="80px" class="pt-2">
            <ElFormItem label="测量类型">
              <ElRadioGroup
                v-model="radioValue"
                class=""
                @change="setMeasurementOptions"
              >
                <ElRadio label="1">点到点</ElRadio>
                <ElRadio label="0">面到面</ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem label="单位">
              <ElSelect
                v-model="units"
                filterable
                placeholder="请选择"
                size="small"
                :teleported="false"
                @change="setMeasurementOptions"
              >
                <ElOption
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="捕捉对象">
              <ElCheckbox
                v-model="vertexSnap"
                label="对齐到顶点"
                @change="setMeasurementOptions"
              />
            </ElFormItem>

            <ElFormItem label="精确度">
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
            </ElFormItem>
          </ElForm>
        </div>
        <div
          class="p-1.5 text-sm text-red-400 hover:text-red-300"
          @click="removeMeasurement"
        >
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

const {
  ui: { isMeasure, isMoveEnabled }
} = useInjectedViewerState()
const options = [
  {
    label: '米',
    value: 'm'
  },
  {
    label: '毫米',
    value: 'mm'
  },
  {
    label: '厘米',
    value: 'cm'
  }
  // ,
  // {
  //   label: '千米',
  //   value: 'km'
  // },
  // {
  //   label: '英寸',
  //   value: 'in'
  // },
  // {
  //   label: '英尺',
  //   value: 'ft'
  // },
  // {
  //   label: '码',
  //   value: 'yd'
  // },
  // {
  //   label: '英里',
  //   value: 'mi'
  // }
]

const {
  ui: { explodeFactor },
  viewer: { instance }
} = useInjectedViewerState()

const visible = ref(false)
const radioValue = ref('1')
const vertexSnap = ref(true)
const units = ref('m')
const precision = ref(2)

const mp = useMixpanel()
watch(explodeFactor, (val) => {
  mp.track('Viewer Action', { type: 'action', name: 'explode', value: val })
})

const setMeasurementOptions = () => {
  // api要求 修改 参数setMeasurementOptions 时候需要将measurements.enabled 设置为false, 之后在改回true

  instance.enableMeasurements(false)
  const measurementOptions = {
    visible: true,
    type: parseInt(radioValue.value),
    vertexSnap: vertexSnap.value,
    units: units.value,
    precision: precision.value
  }
  instance.setMeasurementOptions(measurementOptions)
  instance.enableMeasurements(true)
}

const setMeasure = (value: boolean) => {
  isMeasure.value = value
  isMoveEnabled.value = false
}

watch(isMeasure, (val) => {
  instance.enableMeasurements(val)
})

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
