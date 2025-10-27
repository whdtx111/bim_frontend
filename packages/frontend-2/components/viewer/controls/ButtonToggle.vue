<template>
  <button
    :class="`bar-btn transition w-10 h-10 flex items-center justify-center ${shadowClasses} ${colorClasses} ${disabledClasses} active:scale-[0.9] outline-none`"
    :disabled="disabled"
  >
    <slot></slot>
  </button>
</template>
<script setup lang="ts">
const props = defineProps<{
  active?: boolean
  flat?: boolean
  secondary?: boolean
  disabled?: boolean
}>()

const shadowClasses = computed(() => (props.flat ? '' : ''))

const colorClasses = computed(() => {
  const parts = []
  if (props.active) {
    parts.push('bg-primary')
    if (props.flat) {
      parts.push('bg-flat')
    }
  }
  if (props.secondary) {
    parts.push('bg-primary-secondary')
  }
  return parts.join(' ')
})

const disabledClasses = computed(() => {
  return props.disabled ? 'opacity-50 cursor-not-allowed' : ''
})
</script>
<style lang="scss" scoped>
.bar-btn {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  :deep .iconfont {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    font-size: 20px !important;
  }
  &.bg-primary {
    background-color: #4080ff;
    :deep .iconfont {
      color: #f9fafb;
    }
  }
  &.bg-primary-secondary {
    background-color: #f1f7ff;
    :deep .iconfont {
      color: #4080ff;
    }
  }
  &.bg-flat {
    background-color: transparent !important;
    :deep .iconfont {
      color: #4080ff;
    }
  }
}
</style>
