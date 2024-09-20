<template>
  <ElTag
    disable-transitions
    ref="tag"
    :style="`background: ${backgroundColor};color: ${rgbFormatColor}`"
  >
    {{ props.name }}
  </ElTag>
</template>

<script lang="ts" setup>
import { ElTag } from 'element-plus'
const props = defineProps<{
  color?: string
  name: string
}>()
const tag = ref()
function hexToRgb(hex: string) {
  // 去除颜色代码中的 '#' 符号
  hex = hex.replace('#', '')

  // 将十六进制颜色代码转换为RGB格式
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  // 返回RGB格式的颜色字符串
  return `rgb(${r}, ${g}, ${b})`
}

const rgbFormatColor = computed(() => {
  return props.color ? hexToRgb(props.color) : ''
})

const backgroundColor = computed(() => {
  if (rgbFormatColor.value) {
    const rgb = rgbFormatColor.value.split(')') as Array<string>
    rgb[1] = '.2)'
    const backgroundColor = rgb.join(',')
    return backgroundColor
  }
  return ''
})
// onMounted(() => {
//   if (props.color) {
//     const el = tag.value.$el
//     const rgb = rgbFormatColor.value.split(')') as Array<string>
//     rgb[1] = '.2)'
//     const backgroundColor = rgb.join(',')
//     nextTick(() => {
//       el.style.background = backgroundColor
//       el.style.color = rgbFormatColor.value
//     })
//   }
// })
</script>
<style scoped lang="scss"></style>
