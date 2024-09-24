<template>
  <template v-if="overLength">
    <ElTooltip :content="props.text">
      {{ props.text.slice(0, length) + '...' }}
    </ElTooltip>
  </template>
  <template v-else>{{ props.text }}</template>
</template>

<script lang="ts" setup>
const props = defineProps<{
  text: string
  length: number
}>()

const overLength = computed(() => {
  return props.text.length > props.length
})
</script>
<style scoped lang="scss"></style>
