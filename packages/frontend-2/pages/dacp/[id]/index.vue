<template>
  <div class="page-dacp my-4 px-10 pb-20 mt-20">
    <div v-if="project">
      <ProjectsInviteBanner v-if="invite" :invite="invite" :show-stream-name="false" />
      <!-- Heading text w/ actions -->
      <ProjectPageHeaderNew :project="project" class="mb-8" />
      <div
        class="flex justify-between items-center mb-4 sm:flex-row flex-wrap sm:space-y-0"
      >
        <div
          class="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4 flex-[3_3_0%]"
        >
          <FormButton
            v-tippy="'列表视图/卡片视图'"
            color="card"
            :icon-left="
              gridOrList === GridListToggleValue.List ? Squares2X2Icon : Bars3Icon
            "
            style="font-size: 14px"
            @click="switchView"
          >
            {{ gridOrList === GridListToggleValue.List ? '卡片视图' : '列表视图' }}
          </FormButton>
          <FormButton
            color="card"
            :icon-left="CubeIcon"
            style="font-size: 14px"
            @click="toModelsRoute"
          >
            合模查看
          </FormButton>
        </div>
        <div
          class="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4 grow sm:pt-2"
        >
          <FormTextInput
            v-model="search"
            class="mr-4"
            name="模式搜索"
            :show-label="false"
            placeholder="搜索"
            :custom-icon="MagnifyingGlassIcon"
            color="foundation"
            size="large"
            style="font-size: 14px"
            wrapper-classes="grow sm:w-32"
            :show-clear="search !== ''"
            @change="($event) => updateSearchImmediately($event.value)"
            @update:model-value="updateDebouncedSearch"
          ></FormTextInput>

          <ClientOnly v-if="isOwner || userStore.hasPermission(['projectSpace:2'])">
            <ElButton size="default" @click="showRelationDialog = true">
              <span class="iconfont icon-link pr-1"></span>
              批量关联文件
            </ElButton>
            <ElButton size="default" @click="aiMatchDoc">
              <span class="iconfont icon-link pr-1"></span>
              AI关联文件
            </ElButton>
            <DacpUploadAllInOne @init-event="handleInitEvent" />
          </ClientOnly>
        </div>
      </div>
      <div class="w-full flex flex-row flex-nowrap">
        <div class="flex-1">
          <ElScrollbar class="!h-[70vh]">
            <ProjectPageLatestItemsNew
              :count="project.modelCount.totalCount"
              hide-heading-bottom-margin
              :hide-filters="true"
            >
              <template #default>
                <CommonLoadingBar :loading="showLoadingBar" class="my-2" />
                <ProjectPageModelsListViewNew
                  v-if="gridOrList === GridListToggleValue.List"
                  :search="debouncedSearch"
                  :project="project"
                  disable-pagination
                  :empty-description="'暂无模型文件，待上传'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                />
                <ProjectPageModelsCardViewNew
                  v-if="gridOrList === GridListToggleValue.Grid"
                  :search="debouncedSearch"
                  :project="project"
                  disable-pagination
                  :type="'model'"
                  :empty-description="'暂无模型文件，待上传'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                  @model-clicked="handleCardBox"
                >
                  <template #default>
                    <ProjectPageModelsViewTitle
                      :title="'模型文件'"
                      :icon="'icon-moxingchakan'"
                      :type="'model'"
                    >
                      <template #addModel>
                        <ElButton
                          v-if="canContribute"
                          text
                          type="primary"
                          :icon="Plus"
                          @click="showNewDialog = true"
                        >
                          新增模型
                        </ElButton>
                      </template>
                    </ProjectPageModelsViewTitle>
                  </template>
                </ProjectPageModelsCardViewNew>
              </template>
            </ProjectPageLatestItemsNew>
            <ElDivider border-style="dashed" />
            <ProjectPageLatestItemsNew hide-heading-bottom-margin :hide-filters="true">
              <template #default>
                <CommonLoadingBar :loading="showLoadingBar" class="my-2" />
                <ProjectPageDrawListView
                  v-if="gridOrList === GridListToggleValue.List"
                  :search="debouncedSearch"
                  :project="[]"
                  disable-pagination
                  :empty-description="'暂无图纸文件，待上传'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                />
                <ProjectPageDrawCardView
                  v-if="gridOrList === GridListToggleValue.Grid"
                  :search="debouncedSearch"
                  :project="drawing"
                  disable-pagination
                  :empty-description="'暂无图纸文件，待上传'"
                  :type="'drawing'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                >
                  <template #default>
                    <ProjectPageModelsViewTitle
                      :title="'图纸文件'"
                      :icon="'icon-tuzhiziliao'"
                      :type="'drawing'"
                    >
                      <template #addModel>
                        <ProjectPageDrawFilter
                          v-model:value="currentFilterKeys"
                          @change="handleFilterChange"
                        />
                      </template>
                    </ProjectPageModelsViewTitle>
                  </template>
                </ProjectPageDrawCardView>
              </template>
            </ProjectPageLatestItemsNew>
            <ElDivider border-style="dashed" />
            <ProjectPageLatestItemsNew hide-heading-bottom-margin :hide-filters="true">
              <template #default>
                <CommonLoadingBar :loading="showLoadingBar" class="my-2" />
                <ProjectPageFilesListView
                  v-if="gridOrList === GridListToggleValue.List"
                  :search="debouncedSearch"
                  :project="[]"
                  disable-pagination
                  :empty-description="'暂无文档文件，待上传'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                />
                <ProjectPageFilesCardView
                  v-if="gridOrList === GridListToggleValue.Grid"
                  :search="debouncedSearch"
                  :project="files"
                  disable-pagination
                  :empty-description="'暂无文档文件，待上传'"
                  :type="'document'"
                  @update:loading="queryLoading = $event"
                  @clear-search=";(search = ''), updateSearchImmediately()"
                >
                  <template #default>
                    <ProjectPageModelsViewTitle
                      :title="'文档文件'"
                      :icon="'icon-documentation-files'"
                      :type="'document'"
                    />
                  </template>
                </ProjectPageFilesCardView>
              </template>
            </ProjectPageLatestItemsNew>
          </ElScrollbar>
        </div>
        <Transition name="fade">
          <ProjectPageModelsCardBox
            v-if="isShowBox"
            :model="boxParams.model"
            :project="boxParams.project"
            @close="closeBox"
          />
        </Transition>
      </div>
      <!-- <ProjectPageLatestItemsComments :gridOrList="gridOrList" :project="project" class="mt-8" /> -->
      <ProjectPageModelsRelationDialog
        v-model:relationVisible="showRelationDialog"
        :project="project"
        :model="models"
        :file="allFiles"
      />
      <ProjectPageModelsNewDialog
        v-model:open="showNewDialog"
        :project-id="projectId"
      />
      <DacpFileUploadList
        v-if="showFileList"
        ref="uploadList"
        v-model:listVisible="showFileList"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import { Optional } from '@speckle/shared'
import { graphql } from '~~/lib/common/generated/gql'
import {
  projectPageQuery,
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import { useGeneralProjectPageUpdateTracking } from '~~/lib/projects/composables/projectPages'
import { SpeckleViewer } from '@speckle/shared'
import { allProjectModelsRoute, modelRoute } from '~~/lib/common/helpers/route'
import { CubeIcon } from '@heroicons/vue/24/outline'
import {
  Bars3Icon,
  Squares2X2Icon,
  PlusIcon,
  MagnifyingGlassIcon
} from '@heroicons/vue/24/solid'
import { GridListToggleValue } from '~~/lib/layout/helpers/components'
import { debounce } from 'lodash-es'
import { canModifyModels } from '~~/lib/projects/helpers/permissions'
import { useProjectPageItemViewType } from '~~/lib/projects/composables/projectPages'
import { FetchService, replaceMinioUrls } from '~~/lib/server/fetch/service'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { dwgList } from '~~/lib/auth/services/model'
import vjmap, { IOpenMapParam } from 'vjmap'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { showError } from '#vjmap/utils/ui'
import { Plus } from '@element-plus/icons-vue'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useUserStore } from '~/store/user'
import { useTeamDialogInternals } from '~/lib/projects/composables/team'
import { AIMatchDoc, informDeleteAIWithFile } from '~~/lib/auth/services/ai'
import { emit } from '~/lib/common/helpers/emitter'

graphql(`
  fragment ProjectPageProject on Project {
    id
    createdAt
    ...ProjectPageProjectHeader
    ...ProjectPageStatsBlockTeam
    ...ProjectPageTeamDialog
    ...ProjectPageStatsBlockVersions
    ...ProjectPageStatsBlockModels
    ...ProjectPageStatsBlockComments
    ...ProjectPageLatestItemsModels
    ...ProjectPageLatestItemsComments
  }
`)

definePageMeta({
  middleware: ['require-valid-project']
})

interface UploadProgress {
  id: number
  fileName: string
  progress: number
  size: number
  type: string
  status: 'waiting' | 'loading' | 'failed' | 'succeed'
  isHover: boolean
}

const { $eventBus } = useNuxtApp()
// const app = useAppStore()
// const svc = new vjmap.Service(app.serviceUrl, app.accessToken)

const userStore = useUserStore()
const aiAssistantRef = ref()
const fetchService = new FetchService()
const { triggerNotification } = useGlobalToast()

const search = ref('')
const debouncedSearch = ref('')
const showLoadingBar = ref(false)
const queryLoading = ref(false)
const showRelationDialog = ref(false)
const showFileList = ref(false)
const showNewDialog = ref(false)

const isShowBox = ref(false)
const boxParams = ref({
  project: null,
  model: null
})

const drawing = ref<any>()
const files = ref<any>()
const allFiles = ref<any>()
const currentFilterKeys = ref<string | string[]>('ALL')

const gridOrList = ref(GridListToggleValue.Grid)

const file = ref<HTMLInputElement>()
const upload = ref()
const uploadList = ref()

const fileList: UploadProgress[] = [
  {
    id: 0,
    fileName: '桩基属性表.xls',
    progress: 30,
    size: 12.2,
    type: 'Excel',
    status: 'succeed',
    isHover: false
  },
  {
    id: 1,
    fileName: '长沙水闸平面图.dwg',
    progress: 0,
    size: 12.2,
    type: 'Dwg',
    status: 'failed',
    isHover: false
  },
  {
    id: 2,
    fileName: '承台设计说明.pdf',
    progress: 50,
    size: 8.4,
    type: 'Pdf',
    status: 'loading',
    isHover: false
  },
  {
    id: 3,
    fileName: '承台模型文件.obj',
    progress: 40,
    size: 8.4,
    type: 'Obj',
    status: 'loading',
    isHover: false
  },
  {
    id: 4,
    fileName: '长沙涌水闸v1版本BIM模型.rvt',
    progress: 0,
    size: 8.4,
    type: 'Rvt',
    status: 'waiting',
    isHover: false
  },
  {
    id: 5,
    fileName: '桩基属性表.xls',
    progress: 0,
    size: 10.3,
    type: 'Excel',
    status: 'waiting',
    isHover: false
  }
]

const active = useNavActive()
const router = useRouter()
const { activeUser } = useActiveUser() as any
const appStore = useAppStore()
const route = useRoute()
const projectId = computed(() => route.params.id as string)

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
  }
)

useGeneralProjectPageUpdateTracking({ projectId }, { notifyOnProjectUpdate: true })
const { result: projectPageResult } = useQuery(
  projectPageQuery,
  () => ({
    id: projectId.value,
    token: (route.query.token as Optional<string>) || null
  }),
  () => ({
    // Custom error policy so that a failing invitedTeam resolver (due to access rights)
    // doesn't kill the entire query
    errorPolicy: 'all'
  })
)

const updateDebouncedSearch = debounce(() => {
  debouncedSearch.value = search.value.trim()
}, 500)

const updateSearchImmediately = (val?: string) => {
  updateDebouncedSearch.cancel()
  debouncedSearch.value = (val ?? search.value).trim()
}

const switchView = () => {
  const newVal =
    gridOrList.value === GridListToggleValue.Grid
      ? GridListToggleValue.List
      : GridListToggleValue.Grid
  gridOrList.value = newVal
}

const toModelsRoute = async () => {
  const resourceIdString = SpeckleViewer.ViewerRoute.resourceBuilder()
    .addAllModels()
    .toString()
  let isVip = false
  const projectId = project.value.id
  try {
    const params = {
      streamId: projectId
    }
    const { code, data } = (await fetchService.get(
      '/bff/psql/xiasan/vipUser',
      params
    )) as any
    if (code === 200) {
      isVip = data?.includes(activeUser.value.id)
    }
  } finally {
    const path = modelRoute(projectId, resourceIdString, '', isVip)
    router.push(path)
  }
}
// const handleUpload = () => {
//   file.value && file.value.click();
// }

const handleInitEvent = () => {
  init()
}

const handleCardBox = (pm: any) => {
  isShowBox.value = true
  boxParams.value = {
    project: pm.project,
    model: pm.model
  }
}

const closeBox = () => {
  ;($eventBus as any).emit('card-close')
  isShowBox.value = false
  boxParams.value = {
    project: null,
    model: null
  }
}

const onDeleteFile = async (data) => {
  const res = await informDeleteAIWithFile(data)
}

const fetchDrawings = async (keys?: string) => {
  try {
    showLoadingBar.value = true

    const params: any = {}
    if (keys && keys !== 'ALL') {
      params.keys = keys
    }

    console.log('fetchDrawings 调用，keys:', keys, 'params:', params)

    const res = await fetchService.get(
      `/bff/psql/drawings/details/${projectId.value}`,
      params
    )
    if (res.success || res.code === 200) {
      const drawingData = res.data || []
      replaceMinioUrls(drawingData)

      drawing.value = drawingData.map((item: any) => ({
        name: item.name || item.fileName,
        id: item.id,
        type: 'drawing',
        modifyTime: item.modifyTime || item.updateTime,
        mapId: item.mapId,
        objectId: item.objectId || [],
        url: item.url || item.downloadUrl
      }))
    }
  } catch (error) {
    console.error('获取图纸失败:', error)
    drawing.value = []
  } finally {
    showLoadingBar.value = false
  }
}

const init = async () => {
  // 获取其他文件数据
  fetchService
    .get('/sp/modelMain/getAllStreamFiles.do', {
      streamId: projectId.value || ''
    })
    .then((res: any) => {
      if (res.code === 200) {
        replaceMinioUrls(res.data)
        allFiles.value = res.data
        if (res.data.length > 0) {
          // aiAssistantRef.value.initAssistant()
          emit.emit('init-ai-assistant')
        }
        files.value = res.data.filter((item: any) => item.type === 'file')
      } else {
        ElMessage({
          type: 'error',
          message: res.msg || '服务器异常，请联系网站管理员'
        })
      }
    })

  // 初始加载图纸（不传keys参数）
  await fetchDrawings()
}

const handleListCollapse = (type = '', collapse = false) => {
  console.log('type:', type, 'collapse:', collapse)
}

const handleFilterChange = async (keys: string) => {
  // keys 是要传递给 fetchDrawings 的值（单个值）
  // currentFilterKeys 通过 v-model 自动更新为完整路径
  console.log('=== 过滤器变化 ===')
  console.log('handleFilterChange 接收的 keys:', keys)
  console.log('当前 currentFilterKeys.value:', currentFilterKeys.value)
  await fetchDrawings(keys)
}

const canContribute = computed(() =>
  canModifyModels(projectPageResult.value?.project as any)
)

const project = computed(() => projectPageResult.value?.project)
const models = computed(() => baseResult.value?.project.models)

  const invite = computed(() => projectPageResult.value?.projectInvite)

  const { isOwner } = useTeamDialogInternals({
    props: { project }
  })

  const aiMatchDoc = async () => {
    const params = {
      streamId: projectId.value
    }
    const res = await AIMatchDoc(params)
    console.log(res)
  }

watch(search, (newVal) => {
  if (newVal) showLoadingBar.value = true
  else showLoadingBar.value = false
})

watch(queryLoading, (newVal) => (showLoadingBar.value = newVal))

onBeforeMount(async () => {
  await userStore.handleGetUserPermission()
})
onMounted(() => {
  active.value = 1
  uploadList.value && uploadList.value.changeStatus('success', fileList)
  init()
  ;($eventBus as any).on('dacp-update', () => {
    init()
  })
  ;($eventBus as any).on('dacp-drawing-refresh', async () => {
    // 只刷新图纸列表，保持当前过滤器设置
    const filterKey = Array.isArray(currentFilterKeys.value)
      ? currentFilterKeys.value[currentFilterKeys.value.length - 1]
      : currentFilterKeys.value
    console.log('=== 刷新图纸列表 ===')
    console.log('当前过滤器 currentFilterKeys.value:', currentFilterKeys.value)
    console.log('是否为数组:', Array.isArray(currentFilterKeys.value))
    console.log('提取的过滤键 filterKey:', filterKey)
    await fetchDrawings(filterKey)
  })
  ;($eventBus as any).on('dacp-delete', (data) => {
    onDeleteFile(data)
  })
})
</script>
<style scoped>
.page-dacp {
  .fade-enter-active,
  .fade-leave-active {
    transition: all 0.5s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
    width: 0;
  }

  :deep() {
    .el-divider--horizontal {
      margin-bottom: 0px;
    }

    .el-scrollbar__wrap {
      padding: 10px 0;
    }
  }
}
</style>
