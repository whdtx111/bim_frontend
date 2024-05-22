<template>
  <div class="flex flex-col">
    <!-- Header -->
    <div :class="headingClasses">
      <!-- Left heading (title, See All) -->
      <div
        class="w-full flex flex-col justify-between items-start space-y-1 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between sm:space-x-2"
      >
        <div class="flex items-center">
            <NuxtLink
            v-tippy="'查看全部'"
            class="flex items-center space-x-2 group hover:cursor-pointer"
            :to="seeAllUrl"
            >
                <h2 class="h5 transition group-hover:text-primary">
                    <svg class="icon inline-block align-middle pr-1" style="font-size: 30px;" aria-hidden="true">
                        <use :xlink:href="icon"></use>
                    </svg>
                    <span>{{ title }}</span>
                </h2>
            </NuxtLink>
            <slot name="addModel" />
        </div>
        <div class="cursor-pointer" @click="handleCollapse">
            <span :class="['pr-1', 'inline-block', isCollapse ? 'rotate-180' : '']">
                <i class="iconfont icon-zhedie"></i>
            </span>
            <span>
                {{ isCollapse ? "收起" : "展开全部" }}
            </span>
        </div>
      </div>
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
  title: string
  icon: string
  count: number
  type: string
  seeAllUrl?: string
  hideFilters?: boolean
  hideHeadingBottomMargin?: boolean
}>()

const emits = defineEmits<{
    (e: 'collapse', v: string, c: boolean): void
}>();

const isCollapse = ref(false);

const handleCollapse = () => {
    isCollapse.value = !isCollapse.value;
    emits('collapse', props.type, isCollapse.value);
}

const gridOrList = useProjectPageItemViewType(props.title)
const headingClasses = computed(() => {
  const classes = ['flex flex-wrap']
  if (!props.hideHeadingBottomMargin) {
    classes.push('mb-4')
  }

  return classes.join(' ')
})
</script>
