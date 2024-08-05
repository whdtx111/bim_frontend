<template>
  <FormSelectBase
    v-model="selectValue"
    :items="Object.values(items)"
    label="Project visibility"
    :show-label="showLabel"
    :name="name || 'visibility'"
    :allow-unset="false"
    :disabled="disabled"
    by="id"
  >
    <template #something-selected="{ value }">
      <div class="text-sm">
        <div class="font-bold">
          {{ value.title }}
        </div>
        <span class="text-foreground-2 text-xs">{{ value.description }}</span>
      </div>
    </template>
    <template #option="{ item }">
      <div class="flex flex-col">
        <div class="label">{{ item.title }}</div>
        <div class="label label--light text-foreground-2 text-xs">
          {{ item.description }}
        </div>
      </div>
    </template>
  </FormSelectBase>
</template>
<script setup lang="ts">
import { ProjectVisibility } from '~~/lib/common/generated/gql/graphql'

const emit = defineEmits<{
  (e: 'update:modelValue', v: ProjectVisibility): void
}>()

const props = defineProps<{
  modelValue: ProjectVisibility
  showLabel?: boolean
  name?: string
  disabled?: boolean
}>()

const items = ref<
  Record<
    ProjectVisibility,
    { id: ProjectVisibility; description: string; title: string }
  >
>({
  // [ProjectVisibility.Public]: {
  //   id: ProjectVisibility.Public,
  //   description: '项目将对所有人可见',
  //   title: '可发现的'
  // },
  [ProjectVisibility.Unlisted]: {
    id: ProjectVisibility.Unlisted,
    description: '任何有链接的人都能看到',
    title: '连接共享'
  },
  [ProjectVisibility.Private]: {
    id: ProjectVisibility.Private,
    description: '只有团队成员才能访问',
    title: '私人的'
  }
})

const selectedValue = computed({
  get: () => props.modelValue,
  set: (newVal) => emit('update:modelValue', newVal)
})

const selectValue = computed({
  get: () => items.value[selectedValue.value],
  set: (newVal) => (selectedValue.value = newVal.id)
})
</script>
