<template>
  <div class="space-y-4">
    <div
      v-if="canLeaveProject"
      class="border-l-2 border-danger pl-2 rounded transition hover:bg-red-500/10"
    >
      <Disclosure>
        <DisclosureButton class="pr-3 text-danger h-10 w-full flex items-center">
          <div class="inline-flex items-center space-x-4">
            <ArrowRightOnRectangleIcon class="h-4 w-4" />
            <span>退出项目</span>
          </div>
        </DisclosureButton>
        <DisclosurePanel class="flex flex-col space-y-4 pb-2">
          <div class="flex flex-col space-y-2">
            <div class="label label--light">
              只要你不是唯一的主人你就可以退出项目的合作者列表。
              <b>
                把你从合作者名单上除名是不可逆的
              </b>
              唯一能让你回到名单上的方法就是项目负责人邀请你回来。
            </div>
            <FormButton color="danger" size="sm" class="self-start" @click="onLeave">
              退出
            </FormButton>
          </div>
        </DisclosurePanel>
      </Disclosure>
    </div>
    <div
      v-if="isOwner"
      class="border-l-2 border-danger px-2 rounded transition hover:bg-red-500/10"
    >
      <Disclosure>
        <DisclosureButton class="pr-3 text-danger h-10 w-full flex items-center">
          <div class="inline-flex items-center space-x-4">
            <TrashIcon class="h-4 w-4" />
            <span>删除项目</span>
          </div>
        </DisclosureButton>
        <DisclosurePanel class="flex flex-col space-y-4">
          <form class="flex flex-col space-y-2 pb-2" @submit="onDelete">
            <div class="label label--light">
              删除项目是不可逆的操作!如果您确定要继续，请在输入栏中输入项目名称
              <span class="font-bold">{{ project.name }}，</span>
              然后按“删除。
            </div>
            <div class="flex space-x-2">
              <FormTextInput
                name="projectName"
                label="项目名称"
                size="sm"
                placeholder="Project name"
                :rules="[stringMatchesProjectName]"
                full-width
                validate-on-mount
                validate-on-value-update
                hide-error-message
              />
            </div>
            <FormButton
              color="danger"
              size="sm"
              :disabled="!!Object.values(deleteErrors).length"
              class="self-start"
              submit
            >
              删除
            </FormButton>
          </form>
        </DisclosurePanel>
      </Disclosure>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/vue'
import { TrashIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline'
import { GenericValidateFunction, useForm } from 'vee-validate'
import { ProjectPageTeamDialogFragment } from '~~/lib/common/generated/gql/graphql'
import { useMixpanel } from '~~/lib/core/composables/mp'
import {
  useDeleteProject,
  useLeaveProject
} from '~~/lib/projects/composables/projectManagement'
import { useTeamDialogInternals } from '~~/lib/projects/composables/team'

const stringMatchesProjectName: GenericValidateFunction<string> = (val: string) => {
  return val === props.project.name ? true : 'Value must match the project name exactly'
}

const props = defineProps<{
  project: ProjectPageTeamDialogFragment
}>()

const { handleSubmit: handleDeleteSubmit, errors: deleteErrors } = useForm<{
  projectName: string
}>()

const { isOwner, canLeaveProject } = useTeamDialogInternals({ props: toRefs(props) })
const deleteProject = useDeleteProject()
const leaveProject = useLeaveProject()
const mp = useMixpanel()

const onDelete = handleDeleteSubmit(async () => {
  if (!isOwner.value) return
  await deleteProject(props.project.id, { goHome: true })
  mp.track('Stream Action', { type: 'action', name: 'delete' })
})

const onLeave = async () => {
  if (!canLeaveProject.value) return
  await leaveProject(props.project.id, { goHome: true })
  mp.track('Stream Action', { type: 'action', name: 'leave' })
}
</script>
