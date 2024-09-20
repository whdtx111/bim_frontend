<template>
  <ElTag disable-transitions ref="tag">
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
onMounted(() => {
  const el = tag.value.$el
  console.log(el)
})
</script>
<style scoped lang="scss"></style>
