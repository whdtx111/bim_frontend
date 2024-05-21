<template>
  <NuxtLink :to="projectRoute(project.id)">
    <div
      class="relative group flex flex-col bg-white shadow-md rounded-xl p-5 transition overflow-hidden"
    >
      <div
        class="w-full flex justify-between flex-row flex-wrap"
      >
        <div style="height: 240px;" class="flex-1">
          <PreviewImage :preview-url="previewUrl" />
        </div>
        <div class="dashBoardCard flex-1 inline-flex flex-col justify-between" style="font-size: 14px;">
          <h3 class="py-2 group-hover:text-primary text-hidden lg:w-[80%] md:w-[70%]" :title="project.name">{{ project.name }}</h3>
          <div class="text-zinc-500">
            <div class="py-2">
              <div class="float-left">
                <el-icon class="align-middle"><Edit /></el-icon>
                <span class="pl-1">项目描述</span>
              </div>
              <span class="pl-2 w-[50%] text-hidden">水闸项目</span>
            </div>
            <div class="py-2">
              <el-icon class="align-middle"><Clock /></el-icon>
              <span class="pl-1">更新时间</span>
              <span class="pl-2">{{ updatedAt }}</span>
            </div>
            <div class="py-2">
              <el-icon class="align-middle"><Lock /></el-icon>
              <span class="pl-1">项目权限</span>
              <span class="pl-2">私人</span>
            </div>
            <div class="py-2">
              <el-icon class="align-middle"><Lock /></el-icon>
              <span class="pl-1">模型</span>
              <span class="pl-2">38</span>
              <span class="pl-3">图纸</span>
              <span class="pl-2">59</span>
              <span class="pl-3">文档</span>
              <span class="pl-2">59</span>
            </div>
          </div>
          <UserAvatarGroup :users="teamUsers" :max-count="2" class="ml-2 self-end" />
        </div>
      </div>

      <!-- <div class="flex gap-2 flex-grow col-span-4 lg:col-span-3 flex-wrap">
        <DacpPageModelsCardNew
          :model="model"
          :project="project"
          :show-versions="false"
          :show-actions="false"
          height="h-36"
        />
      </div> -->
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
import { isPendingModelFragment } from '~~/lib/projects/helpers/models'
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
const model = computed(() => {
  const items = props.project.models?.items || []
  return items[0];
})

console.log('project:', props.project);

const updatedAt = computed(() => dayjs(props.project.updatedAt).format('YYYY/MM/DD HH:mm'))

const previewUrl = computed(() =>
  isPendingModelFragment(model.value) ? null : model.value.previewUrl
)
</script>
<style scoped>
  .dashBoardCard{
    .text-hidden{
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
      word-break: break-all;
    }
    h3{
      font-size: 1.4em;
      font-family: 'PingFang Semibold';
    }
  }
</style>
