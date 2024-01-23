<template>
  <LayoutDialog v-model:open="isOpen" max-width="md">
    <div class="flex flex-col text-foreground">
      <div class="h4 font-bold mb-4">删除模型</div>
      <p class="mb-6">
        您确定要删除模型
        <span class="inline font-bold">{{ model.name }}</span>
        吗? 这个动作是不可逆的，这个模型中的所有版本都是不可逆的也被删除!
      </p>
      <div class="flex justify-end">
        <FormButton submit :disabled="loading" color="danger" @click="onDelete">
          删除
        </FormButton>
      </div>
    </div>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { ProjectPageModelsCardDeleteDialogFragment } from '~~/lib/common/generated/gql/graphql'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useDeleteModel } from '~~/lib/projects/composables/modelManagement'

graphql(`
  fragment ProjectPageModelsCardDeleteDialog on Model {
    id
    name
  }
`)

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'deleted'): void
}>()

const props = defineProps<{
  open: boolean
  projectId: string
  model: ProjectPageModelsCardDeleteDialogFragment
}>()

const deleteModel = useDeleteModel()

const loading = ref(false)

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const mp = useMixpanel()

const onDelete = async () => {
  loading.value = true
  const deleted = await deleteModel({
    id: props.model.id,
    projectId: props.projectId
  }).finally(() => (loading.value = false))
  isOpen.value = false
  mp.track('Branch Action', { type: 'action', name: 'delete' })

  if (deleted) emit('deleted')
}
</script>
