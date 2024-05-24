<template>
  <div class="flex flex-col">
    <!-- Header -->
    <div :class="headingClasses">
      <!-- Left heading (title, See All) -->
      <!-- Right heading (filters, grid/list toggle) -->
      <slot v-if="!hideFilters" name="filters">
        <div class="flex space-x-4 items-center grow justify-end flex-wrap">
          <slot name="filters" />
          <LayoutGridListToggle v-model="gridOrList" v-tippy="'交换网格/卡片视图'" />
        </div>
      </slot>
    </div>
    <!-- Main Content -->
    <div>
      <slot :grid-or-list="gridOrList" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { useProjectPageItemViewType } from '~~/lib/projects/composables/projectPages'

const props = defineProps<{
  count: number
  seeAllUrl?: string
  hideFilters?: boolean
  hideHeadingBottomMargin?: boolean
}>()

const gridOrList = useProjectPageItemViewType(props.title)
const headingClasses = computed(() => {
  const classes = ['flex flex-wrap']
  if (!props.hideHeadingBottomMargin) {
    classes.push('mb-4')
  }

  return classes.join(' ')
})
</script>
