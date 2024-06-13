<template>
  <NuxtLink :to="projectRoute(project.id)">
    <div
      class="relative group flex flex-col bg-white shadow-md rounded-xl p-5 transition overflow-hidden"
    >
      <div class="w-full flex justify-between flex-row flex-wrap">
        <div style="height: 240px" class="flex-1 flex items-center">
          <PreviewImage v-if="previewUrl" :preview-url="previewUrl" />
          <PreviewFile v-else :status="'noFile'" />
        </div>
        <div
          class="dashBoardCard flex-1 inline-flex flex-col justify-between"
          style="font-size: 14px"
        >
          <h3
            class="py-2 group-hover:text-primary text-hidden lg:w-[80%] md:w-[70%] font-semibold"
            :title="project.name"
          >
            {{ project.name }}
          </h3>
          <div class="text-zinc-500">
            <div class="py-2 flex items-center">
              <div>
                <ElIcon class="align-middle"><Edit /></ElIcon>
                <span class="pl-1">项目描述</span>
              </div>
              <span class="pl-2 min-w-0 truncate">-</span>
            </div>
            <div class="py-2">
              <ElIcon class="align-middle"><Clock /></ElIcon>
              <span class="pl-1">更新时间</span>
              <span class="pl-2">{{ updatedAt }}</span>
            </div>
            <div class="py-2">
              <ElIcon class="align-middle"><Lock /></ElIcon>
              <span class="pl-1">项目权限</span>
              <span class="pl-2">私人</span>
            </div>
            <div class="py-2">
              <ElIcon class="align-middle"><Lock /></ElIcon>
              <span class="pl-1">模型</span>
              <span class="pl-2">{{ project.models.totalCount }}</span>
              <span class="pl-3">图纸</span>
              <span class="pl-2">{{ drawingCount }}</span>
              <span class="pl-3">文档</span>
              <span class="pl-2">{{ fileCount }}</span>
            </div>
          </div>
          <UserAvatarGroup :users="teamUsers" :max-count="2" class="ml-2 self-end" />
        </div>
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
import { isPendingModelFragment } from '~~/lib/projects/helpers/models'
import { FetchService } from '~~/lib/server/fetch/service'
import { dwgList } from '~~/lib/auth/services/model'

type FileStatus = 'noFile' | ''

const props = defineProps<{
  project: ProjectDashboardItemFragment
}>()

console.log('project:', props.project)

const fetchService = new FetchService()

const projectId = computed(() => props.project.id)

const drawingCount = ref<number>(0)
const fileCount = ref<number>(0)

// Tracking updates to project, its models and versions
useGeneralProjectPageUpdateTracking(
  { projectId },
  { redirectHomeOnProjectDeletion: false }
)

const teamUsers = computed(() => props.project.team.map((t) => t.user))
const model = computed(() => {
  const items = props.project.models?.items || []
  return items[0]
})

const pendingModels = computed(() => props.project.pendingImportedModels)

const hasNoModels = computed(
  () => !props.project.models?.items.length && !pendingModels.value.length
)

const updatedAt = computed(() =>
  dayjs(props.project.updatedAt).format('YYYY/MM/DD HH:mm')
)

const previewUrl = computed(() => (model.value ? model.value.previewUrl : null))

onMounted(async () => {
  const dwgs = await dwgList({ projectId: projectId.value })
  const dwgsCount = dwgs.code === 200 ? dwgs.data.length : 0
  fetchService
    .get('/sp/modelMain/getAllStreamFiles.do', { streamId: projectId.value })
    .then((res: any) => {
      let count1 = dwgsCount,
        count2 = 0
      if (res.code === 200) {
        res.data.map((item: any) => {
          if (item.type === 'drawing') {
            ++count1
          } else if (item.type === 'file') {
            ++count2
          }
        })
      } else {
        ElMessage({
          type: 'error',
          message: res.msg
        })
      }
      drawingCount.value = count1
      fileCount.value = count2
    })
})
</script>
<style scoped>
.dashBoardCard {
  .text-hidden {
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    word-break: break-all;
  }
  h3 {
    font-size: 1.4em;
    font-family: 'PingFang Semibold';
  }
}
</style>
