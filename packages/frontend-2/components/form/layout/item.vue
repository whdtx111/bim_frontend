<template>
  <div class="flex flex-row space-x-3 mb-2">
    <div>
      {{ name }}
    </div>
    <div class="flex-1">
      <slot name="value" />
    </div>
  </div>
</template>
<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
  }>(),
  { name: '' }
)
</script>
