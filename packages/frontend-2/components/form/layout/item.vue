<template>
  <div class="flex items-center flex-row space-x-3 mb-2">
    <div class="w-16 mr-2">
      {{ name }}
    </div>
    <div class="flex-1 text-left">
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
