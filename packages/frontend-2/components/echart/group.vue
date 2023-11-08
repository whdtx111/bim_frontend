<template>
  <div>
    <div>数量:{{ dataLength }} 最小值:{{ minValue }} 最大值:{{ maxValue }}</div>
    <HistogramSlider
      v-if="isHistogram"
      ref="histogramSlider"
      :data="data"
      :min="minValue"
      :max="maxValue"
      :bar-height="100"
      :bar-width="4"
      :bar-gap="6"
      :handle-size="18"
      :step="minValue / 10"
      force-edges
      :keyboard="false"
      :bar-radius="2"
      :colors="['#3F5EFB', '#FC466B']"
      :clip="true"
      :font-size="10"
      grid-text-color="grey"
      drag-interval
      @finish="setFilterHistogram"
    ></HistogramSlider>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref } from 'vue'
import HistogramSlider from 'vue3-histogram-slider'
import 'vue3-histogram-slider/dist/histogram-slider.css'
console.log(HistogramSlider)

const { tableList } = useModelTableData().value
const props = withDefaults(
  defineProps<{
    header: string
    propInfo: { passMin: number; passMax: number }
  }>(),
  { header: '', propInfo: { passMin: 0, passMax: 0 } }
)
const emit = defineEmits<{
  (e: 'update:propInfo', val: { passMin: number; passMax: number }): void
}>()

const minValue = ref(0)
const maxValue = ref(100)
const dataLength = ref(100)
const data = ref([1, 2, 3, 4])
const histogramSlider = ref(null)
const isHistogram = ref(true)

watch(
  () => props.header,
  (newVal) => {
    console.log(newVal)
    isHistogram.value = false
    const array = tableList.map((item: any) => {
      let tempi = Number(item[newVal]) || 0 //将要统计的数据赋值给temp
      tempi = tempi.toFixed(2) * 1
      return tempi
    })
    maxValue.value = Math.max(...array)
    minValue.value = Math.min(...array)
    data.value = array
    setTimeout(() => {
      isHistogram.value = true
    }, 1)
  }
)

const setFilterHistogram = (e) => {
  emit('update:propInfo', {
    passMin: e.from,
    passMax: e.to
  })
  console.log(props.propInfo)
}
// defineExpose({
//   passMin,
//   passMax
// })
onMounted(() => {})
</script>
