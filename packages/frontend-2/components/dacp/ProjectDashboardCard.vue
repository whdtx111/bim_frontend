<template>
  <NuxtLink :to="projectRoute(project.id)">
    <div
      class="relative group flex flex-col md:space-x-2 border-2 border-primary-muted hover:bg-primary-muted rounded-md p-3 transition overflow-hidden"
    >
      <div
        class="w-full flex justify-between flex-row flex-wrap col-span-3 lg:col-span-1 mb-4"
      >
        <div
          class="text-2xl font-bold group-hover:text-primary transition flex-1 truncate"
        >
          <NuxtLink :to="projectRoute(project.id)" class="break-words">
            {{ project.name }}
          </NuxtLink>
          <!-- <UserAvatarGroup :users="teamUsers" :max-count="2" class="mt-2" /> -->
        </div>
        <!-- <div class="flex-grow"></div> -->
        <div class="flex gap-x-2">
          <div class="flex flex-col">
            <span class="text-xs text-foreground-2">更新日期</span>
            <span class="text-sm font-semibold">{{ updatedAt }}</span>
          </div>
          <ElDivider direction="vertical" style="height: 2rem" />
          <div class="flex flex-col">
            <span class="text-xs text-foreground-2">项目权限</span>
            <span class="text-sm font-semibold">
              {{ roleCNName(project.role?.split(':').reverse()[0]) }}
            </span>
          </div>
          <UserAvatarGroup :users="teamUsers" :max-count="2" class="ml-2" />
        </div>
      </div>
      <div class="flex gap-2 flex-grow col-span-4 lg:col-span-3 flex-wrap">
        <DacpPageModelsCard
          v-for="pendingModel in pendingModels"
          :key="pendingModel.id"
          :model="pendingModel"
          :project="project"
          height="h-36"
        />
        <DacpPageModelsCard
          v-for="model in models"
          :key="model.id"
          :model="model"
          :project="project"
          :show-versions="false"
          :show-actions="false"
          height="h-36"
        />
        <ProjectCardImportFileArea
          v-if="hasNoModels"
          :project-id="project.id"
          class="h-48 col-span-4 w-full"
        />
      </div>
      <div
        v-if="modelItemTotalCount > 4"
        class="absolute -right-11 hover:right-0 top-1/2 translate -translate-y-1/2 bg-foundation text-primary text-xs font-bold transition-all opacity-0 group-hover:opacity-100 rounded-l-md shadow-md px-1 py-4"
      >
        +{{ modelItemTotalCount - 4 }} model{{
          modelItemTotalCount - 4 !== 1 ? 's' : ''
        }}
      </div>
    </div>
  </NuxtLink>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs'
import { ProjectDashboardItemFragment } from '~~/lib/common/generated/gql/graphql'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { UserCircleIcon, ClockIcon, CubeIcon } from '@heroicons/vue/24/outline'
import { projectRoute } from '~~/lib/common/helpers/route'
import { useGeneralProjectPageUpdateTracking } from '~~/lib/projects/composables/projectPages'
import { roleCNName } from '~~/lib/common/helpers/chinesization'
const props = defineProps<{
  project: ProjectDashboardItemFragment
}>()

const projectId = computed(() => props.project.id)

// Tracking updates to project, its models and versions
useGeneralProjectPageUpdateTracking(
  { projectId },
  { redirectHomeOnProjectDeletion: false }
)

const teamUsers = computed(() => props.project.team.map((t) => t.user))
const pendingModels = computed(() => props.project.pendingImportedModels)
const models = computed(() => {
  const items = props.project.models?.items || []
  return items.slice(0, Math.max(0, 4 - pendingModels.value.length))
})
const updatedAt = computed(() => dayjs(props.project.updatedAt).from(dayjs()))

const hasNoModels = computed(() => !models.value.length && !pendingModels.value.length)
const modelItemTotalCount = computed(
  () => props.project.models.totalCount + pendingModels.value.length
)
</script>
