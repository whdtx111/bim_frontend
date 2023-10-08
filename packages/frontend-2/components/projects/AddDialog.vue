<template>
  <LayoutDialog v-model:open="open" max-width="lg">
    <form class="flex flex-col text-foreground" @submit="onSubmit">
      <div class="h4 font-bold mb-4">创建新项目</div>
      <div class="flex flex-col space-y-3 mb-6">
        <FormTextInput
          name="name"
          label="项目名称"
          placeholder="项目名称"
          size="lg"
          :rules="[isRequired, isStringOfLength({ maxLength: 512 })]"
          show-required
          auto-focus
        />
        <FormTextArea
          name="description"
          label="项目描述"
          placeholder="描述(可选)"
          size="lg"
          :rules="[isStringOfLength({ maxLength: 65536 })]"
        />
      </div>
      <div
        class="flex flex-col space-y-4 items-end md:flex-row md:justify-between md:items-center md:space-y-0"
      >
        <ProjectVisibilitySelect
          v-model="visibility"
          class="sm:max-w-none w-full sm:w-80"
        />
        <div class="space-x-2">
          <FormButton text color="secondary" @click="open = false">取消</FormButton>
          <FormButton submit>创建项目</FormButton>
        </div>
      </div>
    </form>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { ProjectVisibility } from '~~/lib/common/generated/gql/graphql'
import { isRequired, isStringOfLength } from '~~/lib/common/helpers/validation'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useCreateProject } from '~~/lib/projects/composables/projectManagement'

type FormValues = {
  name: string
  description?: string
}

const emit = defineEmits<{
  (e: 'update:open', val: boolean): void
  (e: 'created'): void
}>()

const props = defineProps<{
  open: boolean
}>()

const createProject = useCreateProject()
const { handleSubmit } = useForm<FormValues>()

const visibility = ref(ProjectVisibility.Unlisted)

const open = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const mp = useMixpanel()

const onSubmit = handleSubmit(async (values) => {
  await createProject({
    ...values,
    visibility: visibility.value
  })
  emit('created')
  mp.track('Stream Action', { type: 'action', name: 'create' })
  open.value = false
})
</script>
