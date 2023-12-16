<template>
  <LayoutDialog v-model:open="open" max-width="md">
    <form class="flex flex-col text-foreground" @submit="onSubmit">
      <div class="h4 font-bold mb-4">创建新项目</div>
      <div class="flex flex-col space-y-4 mb-6">
        <el-row :gutter="20">
          <el-col :span="6"><div class="grid-content ep-bg-purple" /></el-col>
          <el-col :span="18"><div class="grid-content ep-bg-purple" /></el-col>
        </el-row>
        <FormLayoutItem name="项目名称">
          <template #value>
            <FormTextInput
              name="name"
              label="项目名称"
              placeholder="请输入一个项目名称(必填)"
              :rules="[isRequired, isStringOfLength({ maxLength: 512 })]"
              auto-focus
              class="text-xs"
            />
          </template>
        </FormLayoutItem>
        <FormLayoutItem name="项目描述">
          <template #value>
            <FormTextArea
              name="description"
              label="项目描述"
              placeholder="请添加一个项目描述(选填)"
              size="lg"
              :rules="[isStringOfLength({ maxLength: 65536 })]"
              class="text-xs"
            />
          </template>
        </FormLayoutItem>
        <FormLayoutItem name="分享权限">
          <template #value>
            <ProjectVisibilitySelect
              v-model="visibility"
              class="sm:max-w-none w-full sm:w-80"
            />
          </template>
        </FormLayoutItem>
      </div>
      <div class="flex justify-end space-x-2">
        <FormButton text size="base" color="secondary" @click="open = false">取消</FormButton>
        <FormButton submit size="base" class="ms">创建项目</FormButton>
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
