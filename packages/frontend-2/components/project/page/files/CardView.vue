<template>
  <div class="flex flex-row">
    <div class="flex-1">
      <slot />
      <div v-if="itemsCount" :class="cardClass">
        <!-- Decrementing z-index necessary for the actions menu to render correctly. Each card has its own stacking context because of the scale property -->
        <ProjectPageFilesCard
          v-for="(item, i) in items"
          :key="item.id"
          :file="item"
          :models="models"
          :show-actions="showActions"
          :show-versions="showVersions"
          :disable-default-link="disableDefaultLinks"
          :style="`z-index: ${items.length - i};`"
          @click="($event) => emit('model-clicked', $event)"
        />
      </div>
      <template v-else-if="items.length === 0">
        <div class="flex flex-col justify-center items-center">
          <ElImage :src="FolderEmpty" class="w-[160px]" />
          <div>
            <span>{{ emptyDescription }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import {
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import FolderEmpty from 'assets/images/folder-empty.png'

const emit = defineEmits<{
  (e: 'update:loading', v: boolean): void
  (e: 'model-clicked', v: any): void
  (e: 'clear-search'): void
}>()

const props = withDefaults(
  defineProps<{
    project: any
    search?: string
    showActions?: boolean
    showVersions?: boolean
    disableDefaultLinks?: boolean
    emptyDescription: string
    type: string
  }>(),
  {
    showActions: true,
    showVersions: true
  }
)

const { $eventBus } = useNuxtApp()

const route = useRoute()

const collapseContext = useCollapseContext().value

const isShowBox = ref<boolean>(false)

const projects = computed(() => props.project || [])

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
  }
)

const items = computed(() => {
  switch (props.type) {
    case 'model':
      return collapseContext.model ? projects.value : projects.value.slice(0, 5)
    case 'drawing':
      return collapseContext.drawing ? projects.value : projects.value.slice(0, 5)
    case 'document':
      return collapseContext.document ? projects.value : projects.value.slice(0, 5)
  }
})

const models = computed(() => baseResult.value?.project.models)

provide('models', models)

const itemsCount = computed(() => items.value.length)

const cardClass = computed(() =>
  isShowBox.value
    ? [
        'pt-2',
        'pl-1',
        'pr-5',
        'grid',
        'grid-cols-1',
        'md:grid-cols-2',
        'lg:grid-cols-3',
        'gap-3'
      ]
    : [
        'pt-2',
        'pl-1',
        'pr-5',
        'grid',
        'grid-cols-1',
        'md:grid-cols-3',
        'lg:grid-cols-5',
        'gap-3'
      ]
)

onMounted(() => {
  // items.value = originItems;
  ;($eventBus as any).on('card-close', () => {
    if (props.type === 'model') {
      isShowBox.value = false
    }
  })
})
</script>
