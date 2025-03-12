<template>
  <ClientOnly>
    <div class="h-full">
      <div
        class="page-box p-3 flex flex-row flex-nowrap justify-between items-center bg-white text-black"
      >
        <div class="flex items-center">
          <i
            class="iconfont icon-arrow-narrow-left cursor-pointer"
            style="font-size: 24px"
            @click="handleRoute"
          ></i>
          <span class="text-lg font-semibold ml-2" style="font-size: 24px">
            模板元数据表
          </span>
          <span class="pl-2 cursor-pointer">
            <ElPopover title="说明-有模型情况" width="200" v-if="model?.previewUrl">
              <template #reference>
                <svg class="icon svg-icon text-2xl" aria-hidden="true">
                  <use xlink:href="#icon-doubt-circle"></use>
                </svg>
              </template>
              <div class="flex flex-col gap-1">
                <div>1.创建选择数据模板</div>
                <div>2.关联构件与WBS部位</div>
                <div>3.选择属性集与WBS绑定</div>
              </div>
            </ElPopover>
            <ElPopover title="说明-无模型情况" width="200" v-else>
              <template #reference>
                <svg class="icon svg-icon text-2xl" aria-hidden="true">
                  <use xlink:href="#icon-doubt-circle"></use>
                </svg>
              </template>
              <div class="flex flex-col gap-1">
                <div>1.创建选择数据模板</div>
                <div>2.选择属性集与WBS绑定</div>
                <div>3.下载模板用于指导建模</div>
              </div>
            </ElPopover>
          </span>
          <span
            class="inline-block px-2 py-1 rounded ml-3"
            :class="model?.previewUrl ? 'with-model' : 'no-model'"
            v-if="model"
          >
            <i class="iconfont icon-moxingchakan"></i>
            <span class="pl-1 truncate">{{ model?.name }}</span>
          </span>
        </div>
        <div class="page-toolbar">
          <span class="icon-title" @click="handleRequest">
            <i class="iconfont icon-tongbu icon"></i>
            <span class="pl-1 title">同步数据</span>
          </span>
          <span class="icon-title" @click="handleImport">
            <i class="iconfont icon-wenjian-daoru icon"></i>
            <span class="pl-1 title">导入</span>
          </span>
          <span class="icon-title" @click="handleDownload">
            <i class="iconfont icon-download-cloud icon"></i>
            <span class="pl-1 title">下载</span>
          </span>
          <span class="icon-title" @click="copyUrl">
            <i class="iconfont icon-fenxiang-m icon"></i>
            <span class="pl-1 title">分享</span>
          </span>
        </div>
      </div>
      <div class="w-full page-template relative flex flex-row flex-nowrap">
        <div class="page-template-tree flex flex-col flex-nowrap h-full w-[320px]">
          <MineTab :tabs="tabs" :active="activeName" @tab-change="handleTabChange">
            <div v-if="activeName === 'first'" style="height: calc(100% - 52px)">
              <TemplateMenu />
            </div>
            <div v-if="activeName === 'second'" style="height: calc(100% - 52px)">
              <TemplateResolve @part-collapse="handlePartCollapse" ref="resolveRef" />
            </div>
          </MineTab>
        </div>
        <div v-show="activeName === 'first'" class="page-template-template">
          <MineComponentEmptyTemplate v-show="isCreate" />
          <TemplateInfoPreview
            v-show="!isCreate"
            ref="infoPreviewRef"
            @go-wbs-tab="handleGoWbsGab"
          />
        </div>
        <div v-show="activeName === 'second'" class="page-template-part">
          <Transition name="fade">
            <div v-show="isPartShow" class="w-[320px] shrink-0 h-full">
              <TemplatePart
                class="w-full bg-white h-full"
                @part-show="handlePartShow"
                @flush-wbsTree="handleFlushWbsTree"
              />
            </div>
          </Transition>
          <MineTableNew
            class="page-template-part-table"
            :class="{ 'full-width': !isPartShow }"
          />
        </div>
      </div>
    </div>
    <DialogPartDialog
      ref="partDialog"
      v-model:part-visible="partVisible"
      @flush-wbs-tree="handleFlushWbsTree"
    />
    <TemplateSyncDataToRevit ref="syncDataToRevitRef" />
    <TemplateImportDataToRevit ref="importDataToRevitRef" />
  </ClientOnly>
</template>
<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import { useSetupViewer } from '~~/lib/viewer/composables/setup'
import { graphql } from '~~/lib/common/generated/gql'
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import { projectPageQuery, latestModelsQuery } from '~~/lib/projects/graphql/queries'
import { Optional } from '@speckle/shared'
import { Excel, ExcelInfo, exportExcel } from '~~/components/Mine/excel'
import '~/assets/css/common.scss'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { FetchService } from '~/lib/server/fetch/service'
import { useUserStore } from '~/store/user'

const appStore = useAppStore()

const userStore = useUserStore()

definePageMeta({
  keepalive: false,
  permissionCodes: ['dataTemplate:1,2'],
  middleware: 'auth'
})

interface TabItem {
  id: number
  label: string
  value: string
}

const route = useRoute()
const router = useRouter()

const resolveRef = ref()
const infoPreviewRef = ref()
const syncDataToRevitRef = ref()
const importDataToRevitRef = ref()

const isCreate = computed(() => appStore.templateSelect.type !== 'template')

const projectId = computed(() => route.params.id as string)

const fetchService = new FetchService()

const state = useSetupViewer({
  projectId
})

const navActive = useState('navActive')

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

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
  }
)

const partDialog = ref()

const partVisible = ref<boolean>(false)

const isPartShow = ref<boolean>(false)

const activeName = ref('first')
const tabs = ref<TabItem[]>([
  { id: 0, label: '数据交换模板', value: 'first' },
  { id: 1, label: '工程分解结构', value: 'second' }
])

const copyUrl = () => {
  const { copy } = useClipboard({ legacy: true })
  const url = new URL(window.location.href).toString()
  copy(url)
  ElMessage({
    message: '分享链接已复制，即可一键粘贴分享',
    type: 'success'
  })
}

const handleRequest = () => {
  syncDataToRevitRef.value.handleOpen()
}

const handleImport = () => {
  importDataToRevitRef.value.handleOpen()
}

const handlePartShow = () => {
  partVisible.value = true
}

const handlePartCollapse = () => {
  isPartShow.value = true
}

const handleTabChange = (val: string) => {
  tabs.value.map((item: any) => {
    if (item.value === val) {
      activeName.value = val
    }
  })
  if (val === 'first') {
    isPartShow.value = false
  }
}

const handleFlushWbsTree = () => {
  resolveRef.value.handleFlushTree()
}

const handleDownload = async () => {
  const { templateId: tempId } = appStore
  const { data: commitId } = await appStore.getResourceId('')
  const params = {
    tempId,
    streamId: appStore.projectId,
    commitId,
    branchId: appStore.modelId
  }
  if (!tempId) {
    return ElMessage.warning('请选择一个模板进行下载')
  }
  const excelInfo = infoPreviewRef.value.handleGetExcelInfo()
  for (const excelName in excelInfo) {
    const { columns, data, tabName } = excelInfo[excelName]
    if (tabName === 'projectInfo') {
      //只下载项目信息
      const blob = await exportExcel(columns, data, [])
      const url = URL.createObjectURL(new Blob([blob]))
      const aLink = document.createElement('a')
      aLink.setAttribute('download', excelName + '.xlsx')
      aLink.setAttribute('href', url)
      document.body.appendChild(aLink)
      aLink.click()
      document.body.removeChild(aLink)
      URL.revokeObjectURL(url)
    }
  }
  await appStore.handleDownloadFile('/wbe/sp/excel/exportExcelSheet.do', params)
  await appStore.handleDownloadFile('/wbe/sp/excel/exportPage3Excel.do', params)
}

const handleRoute = () => {
  const path = `/dacp/${projectId.value}`
  router.push(path)
}

const handleGoWbsGab = () => {
  activeName.value = 'second'
}

graphql(`
  fragment ModelPageProject on Project {
    id
    createdAt
    name
  }
`)

const project = computed(() => projectPageResult.value?.project || null)
const model = computed(
  () =>
    baseResult.value?.project.models.items.filter(
      (item: any) => item.id === route.params.modelId
    )?.[0] || null
)
console.log('projectPageResult:', projectPageResult, 'baseResult:', baseResult)
watch(
  () => project,
  (data) => {
    appStore.$patch((state) => {
      state.projectInfo = data
    })
  },
  { immediate: true }
)

watch(
  () => model,
  (data) => {
    appStore.$patch((state) => {
      state.modelInfo = data
    })
  },
  { immediate: true }
)
onMounted(() => {
  navActive.value = 1
  //拉取全部字典
  // appStore.handleGetAllDict()
})
</script>
<style scoped lang="scss">
.with-model {
  background: rgba(232, 243, 255, 1);
  font-family: PingFang SC;
  font-size: 12px;
  font-weight: 400;
  color: rgba(64, 128, 255, 1);
  display: flex;
  align-items: center;
}

.no-model {
  background: rgba(242, 244, 247, 1);
  font-family: PingFang SC;
  color: rgba(71, 84, 103, 1);
  font-size: 12px;
  font-weight: 400;
  display: flex;
  align-items: center;
}
.page-box {
  border-bottom: 1px solid #d0d5dd;
  margin-top: 56px;
  height: 60px;
  .page-toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    .icon-title {
      cursor: pointer;
      color: #475467;
      &:hover {
        color: var(--el-color-primary);
      }
      .icon {
        font-size: 20px;
      }
      .title {
        font-family: PingFang SC;
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
      }
    }
  }
}
.page-template {
  height: calc(100% - 56px - 60px);
  margin-top: 1px;
  &-tree {
  }
  &-template {
    width: calc(100% - 320px);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  &-part {
    width: calc(100% - 320px);
    display: flex;
    &-table {
      width: calc(100% - 320px);
      &.full-width {
        width: 100%;
      }
    }
  }
  .fade-enter-active,
  .fade-leave-active {
    transition: all 0.5s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
    width: 0;
  }
}
</style>
