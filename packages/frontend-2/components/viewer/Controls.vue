<template>
  <div>
    <!-- 面包屑导航条 -->
    <div
      :style="[styleComputed]"
      :class="`absolute z-20 flex flex-row items-center bg-white px-2 top-14 left-0 h-10 rounded-b-md justify-between`"
    >
      <div class="flex flex-row items-center">
        <NuxtLink
          :to="'/'"
          class="flex items-center text-sm ml-2.5"
          active-class="text-primary font-bold"
        >
          <ElIcon class="mt-0.5">
            <Folder />
          </ElIcon>
          <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
            <div>项目库</div>
          </div>
          <ElIcon class="mt-0.5">
            <ArrowRight />
          </ElIcon>
        </NuxtLink>
        <NuxtLink
          :to="link"
          class="flex items-center text-sm ml-2.5"
          active-class="text-primary font-bold"
        >
          <ElIcon class="mt-0.5">
            <Folder />
          </ElIcon>
          <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
            <div>{{ projectPageResult?.project?.name }}</div>
          </div>
          <ElIcon class="mt-0.5">
            <ArrowRight />
          </ElIcon>
        </NuxtLink>
        <NuxtLink
          class="flex items-center text-sm ml-2.5"
          active-class="text-primary font-bold"
        >
          <ElIcon class="mt-0.5">
            <View />
          </ElIcon>
          <div class="max-w-[120px] md:max-w-[200px] lg:max-w-[300px] truncate pl-1">
            <div v-if="props.preview">文件预览</div>
            <div v-else>模型查看器</div>
          </div>
        </NuxtLink>
      </div>
      <ElInput
        style="width: 520px"
        size="default"
        v-model="AiKeyword"
        placeholder="输入例如“帮我找出厚度等于200mm的墙”"
        @keyup.enter="submitAi"
      >
        <template #append>
          <ElButton :icon="Search" @click="submitAi" />
        </template>
        <template #prefix>
          <!-- <span class="icon iconfont icon-AI"></span> -->
          <svg
            class="icon"
            style="
              width: 1em;
              height: 1em;
              font-size: 24px;
              vertical-align: middle;
              fill: currentColor;
              overflow: hidden;
            "
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="3999"
          >
            <path
              d="M938.581333 298.666667a85.333333 85.333333 0 1 1-170.666666 0 85.333333 85.333333 0 0 1 170.666666 0zM310.656 263.125333a42.666667 42.666667 0 0 1 39.04-25.472h111.914667a42.666667 42.666667 0 0 1 41.045333 31.061334l124.032 438.869333a42.666667 42.666667 0 0 1-41.088 54.272h-44.928a42.666667 42.666667 0 0 1-41.216-31.573333L400.554667 361.386667l-128.256 290.730666H322.986667a42.666667 42.666667 0 0 1 39.594666 58.496l-14.592 36.565334a42.666667 42.666667 0 0 1-39.637333 26.837333H150.698667a42.666667 42.666667 0 0 1-39.04-59.904L310.656 263.125333z m483.285333 169.642667h60.416a42.666667 42.666667 0 0 1 42.410667 47.36l-27.093333 243.797333a42.666667 42.666667 0 0 1-42.410667 37.973334h-60.416a42.666667 42.666667 0 0 1-42.410667-47.36l27.093334-243.84a42.666667 42.666667 0 0 1 42.410666-37.973334z"
              fill="#4080FF"
              p-id="4000"
            ></path>
          </svg>
        </template>
      </ElInput>
      <div class="flex flex-row items-center">
        <img
          v-tippy="'模型隐藏反转'"
          src="~~/assets/images/model/reversal.svg"
          class="h-6 w-6 mx-2 cursor-pointer hover:text-primary"
          alt="模型隐藏反转"
          @click="reversal"
        />
        <ElIcon
          v-tippy="'保存模型快照'"
          class="h-6 mx-2 cursor-pointer hover:text-primary"
          size="24"
          @click="saveTint"
        >
          <CameraFilled />
        </ElIcon>
        <ElIcon
          v-tippy="'分享'"
          class="h-6 mx-2 cursor-pointer hover:text-primary"
          size="24"
          @click="copyUrl"
        >
          <Share />
        </ElIcon>
        <!-- <ElButton type="danger" :icon="User" />
        <ElButton type="info" :icon="Star" />
        <ElButton type="info" :icon="Share" /> -->
      </div>
    </div>
    <div v-if="!props.split">
      <!-- 左侧按钮 -->
      <div
        class="absolute z-20 flex h-screen flex-col space-y-2 bg-green-300/0 px-2 pt-[7.2rem]"
      >
        <!-- 视图 -->
        <ViewerControlsButtonToggle
          v-tippy="modelsShortcut"
          :active="activeControl === 'models'"
          @click="toggleActiveControl('models')"
        >
          <CubeIcon class="h-5 w-5" />
        </ViewerControlsButtonToggle>
        <!-- <ViewerControlsButtonToggle
        v-tippy="explorerShortcut"
        :active="activeControl === 'explorer'"
        @click="toggleActiveControl('explorer')"
      >
        <IconFileExplorer class="h-5 w-5" />
      </ViewerControlsButtonToggle> -->

        <!-- TODO -->
        <!-- <ViewerControlsButtonToggle
        :active="activeControl === 'filters'"
        @click="toggleActiveControl('filters')"
      >
        <FunnelIcon class="w-5 h-5" />
      </ViewerControlsButtonToggle> -->

        <!-- Comment threads -->
        <ViewerControlsButtonToggle
          v-tippy="discussionsShortcut"
          :active="activeControl === 'discussions'"
          @click="toggleActiveControl('discussions')"
        >
          <ChatBubbleLeftRightIcon class="h-5 w-5" />
        </ViewerControlsButtonToggle>
        <!-- 点击右边树收缩 -->
        <ViewerControlsButtonToggle
          v-tippy="structureShortcut"
          :active="tourStage.isStructure"
          @click="clickIsStructure()"
        >
          <img
            v-if="tourStage.isStructure"
            src="~~/assets/images/model/structure1.svg"
            class="h-6 w-6"
            alt="unfold"
          />
          <img
            v-else
            src="~~/assets/images/model/structure2.svg"
            class="h-6 w-6"
            alt="unfold"
          />
        </ViewerControlsButtonToggle>
        <!-- 点击下方表格收缩 -->
        <ViewerControlsButtonToggle
          v-if="!IsMobileDevice"
          v-tippy="tableShortcut"
          :active="tourStage.isShowTable"
          @click="clickIsTable()"
        >
          <ElIcon :size="20">
            <Tickets />
          </ElIcon>
        </ViewerControlsButtonToggle>

        <ViewerControlsButtonToggle
          v-tippy="'模型快照配置'"
          :active="activeControl === 'coloer'"
          @click="toggleActiveControl('coloer')"
        >
          <ElIcon :size="20">
            <BrushFilled />
          </ElIcon>
        </ViewerControlsButtonToggle>
        <!-- TODO: direct add comment -->
        <!-- <ViewerCommentsDirectAddComment v-show="activeControl === 'comments'" /> -->
        <ViewerControlsButtonToggle
          v-if="!IsMobileDevice && !preview"
          v-tippy="'显示 / 隐藏图纸'"
          :active="tourStage.isShowDWG"
          @click="clickIsShowDWG()"
        >
          <ElIcon :size="20">
            <i class="iconfont icon-tuzhiziliao"></i>
          </ElIcon>
        </ViewerControlsButtonToggle>
        <ViewerControlsButtonToggle
          v-if="!IsMobileDevice && !preview"
          v-tippy="'碰撞检测'"
          :active="activeControl === 'collision'"
          @click="toggleActiveControl('collision')"
        >
          <img
            v-show="activeControl === 'collision'"
            style="width: 17px"
            src="~~/assets/images/model/collisionOn.svg"
            alt="Projection"
          />
          <img
            v-show="activeControl !== 'collision'"
            style="width: 17px"
            src="~~/assets/images/model/collisionOff.svg"
            alt="Projection"
          />
        </ViewerControlsButtonToggle>
        <ViewerControlsButtonToggle
          v-if="!IsMobileDevice && !preview"
          v-tippy="'过滤器'"
          :active="activeControl === 'modelFilter'"
          @click="toggleActiveControl('modelFilter')"
        >
          <FunnelIcon class="h-5 w-5" />
        </ViewerControlsButtonToggle>
        <ViewerControlsButtonToggle
          v-if="!IsMobileDevice && !preview"
          v-tippy="'选择集'"
          :active="activeControl === 'selectCollectiong'"
          @click="toggleActiveControl('selectCollectiong')"
        >
          <img
            v-show="activeControl === 'selectCollectiong'"
            style="width: 17px"
            src="~~/assets/images/model/quick_selection_selected.svg"
            alt="Projection"
          />
          <img
            v-show="activeControl !== 'selectCollectiong'"
            style="width: 17px"
            src="~~/assets/images/model/quick_selection_normal.svg"
            alt="Projection"
          />
        </ViewerControlsButtonToggle>
        <ViewerControlsButtonToggle
          v-tippy="'云端赋码'"
          :active="bindCodeVisible"
          @click="() => bindCodeRef.open()"
        >
          <span class="icon iconfont icon-goujianfuma h-5 w-5]"></span>
        </ViewerControlsButtonToggle>
      </div>
      <!-- 底部按钮组 -->
      <div :class="`absolute -translate-x-1/2 z-20`" :style="[styleBottom]">
        <!-- Standard viewer controls -->
        <ViewerControlsButtonGroup>
          <!-- Zoom extents -->
          <ViewerControlsButtonToggle
            v-tippy="zoomExtentsShortcut"
            flat
            secondary
            @click="trackAndzoomExtentsOrSelection()"
          >
            <ArrowsPointingOutIcon class="h-4 w-4 mt-2" />
          </ViewerControlsButtonToggle>

          <!-- Projection type -->
          <!-- TODO (Question for fabs): How to persist state between page navigation? e.g., swap to iso mode, move out, move back, iso mode is still on in viewer but not in ui -->
          <ViewerControlsButtonToggle
            v-tippy="projectionShortcut"
            flat
            secondary
            :active="!isOrthoProjection"
            @click="trackAndtoggleProjection()"
          >
            <!-- <IconPerspective v-if="isOrthoProjection" class="h-4 w-4" /> -->
            <!-- <IconPerspectiveMore class="h-4 w-4" /> -->
            <img
              v-if="!isOrthoProjection"
              src="~~/assets/images/model/Projection1.svg"
              class="h-4"
              alt="Projection"
            />
            <img
              v-else
              src="~~/assets/images/model/Projection2.svg"
              class="h-4"
              alt="Projection"
            />
          </ViewerControlsButtonToggle>

          <!-- Section Box -->
          <ViewerControlsButtonToggle
            v-tippy="sectionBoxShortcut"
            flat
            secondary
            :active="isSectionBoxEnabled"
            @click="sectionBoxClick()"
          >
            <ScissorsIcon class="h-5 w-5" />
          </ViewerControlsButtonToggle>

          <!-- Sun and lights -->
          <ViewerSunMenu v-tippy="'光照'" />

          <!-- Explosion -->
          <ViewerExplodeMenu v-tippy="'爆炸'" />

          <ViewerExplodeSpecialMenu v-tippy="'拆解'" />

          <!-- 移动 -->
          <ViewerControlsButtonToggle
            v-tippy="movingBoxShortcut"
            flat
            secondary
            :active="isMoveEnabled"
            @click="toggleMove()"
          >
            <img
              v-show="!isMoveEnabled"
              src="~~/assets/images/model/moving1.svg"
              class="h-4"
              alt="Projection"
            />
            <img
              v-show="isMoveEnabled"
              src="~~/assets/images/model/moving2.svg"
              class="h-4"
              alt="Projection"
            />
          </ViewerControlsButtonToggle>

          <!-- 测量 -->
          <ViewerMeasureMenu v-tippy="'测量'" />

          <!-- 装箱 -->
          <ViewerControlsButtonToggle
            v-tippy="rectPackShortcut"
            flat
            secondary
            :active="isPackEnabled"
            @click="togglePack()"
          >
            <img
              v-show="!isPackEnabled"
              src="~~/assets/images/model/pack1.svg"
              alt="Projection"
            />
            <img
              v-show="isPackEnabled"
              src="~~/assets/images/model/pack2.svg"
              alt="Projection"
            />
          </ViewerControlsButtonToggle>

          <!-- Views -->
          <ViewerViewsMenu v-tippy="'摄像机'" />

          <!-- Settings -->
          <ViewerSettingsMenu v-tippy="'设置'" />
          <!-- 开启/关闭评论 -->
          <div
            class="w-10 h-10 flex items-center justify-center rounded-full mr-2 cursor-pointer bg-blue-500"
            @click="setReview"
          >
            <ElIcon v-show="!tourStage.isReview" color="#ffffff">
              <Comment />
            </ElIcon>
            <ElIcon v-show="tourStage.isReview" color="#ffffff">
              <CloseBold />
            </ElIcon>
          </div>
        </ViewerControlsButtonGroup>
      </div>
      <div
        ref="scrollableControlsContainer"
        :class="`simple-scrollbar absolute z-20 mx-14 mt-[4rem] mb-4 w-72 overflow-y-auto px-[2px] py-[2px] top-12 transition ${
          activeControl !== 'none'
            ? 'translate-x-0 opacity-100'
            : '-translate-x-[100%] opacity-0'
        }`"
        :style="{
          maxHeight: maxHeight
        }"
      >
        <div v-show="resourceItems.length !== 0 && activeControl === 'models'">
          <KeepAlive>
            <div :class="`ax-h-80 `">
              <ViewerResourcesList
                v-if="!enabled"
                class="pointer-events-auto"
                @loaded-more="scrollControlsToBottom"
                @close="activeControl = 'none'"
              />
              <ViewerCompareChangesPanel v-else @close="activeControl = 'none'" />
            </div>
          </KeepAlive>
        </div>
        <!-- <div v-show="resourceItems.length !== 0 && activeControl === 'explorer'">
        <KeepAlive>
          <ViewerExplorer class="pointer-events-auto" @close="activeControl = 'none'" />
        </KeepAlive>
      </div> -->
        <ViewerComments
          v-if="resourceItems.length !== 0 && activeControl === 'discussions'"
          class="pointer-events-auto"
          @close="activeControl = 'none'"
        />
        <ViewerFilters
          v-if="resourceItems.length !== 0 && activeControl === 'filters'"
          class="pointer-events-auto"
        />
        <!-- 着色配置列表 -->
        <ViewerColoerList
          v-if="resourceItems.length !== 0 && activeControl === 'coloer'"
          class="pointer-events-auto"
          @close="activeControl = 'none'"
        />
        <!-- 碰撞检测列表 -->
        <ViewerCollision
          v-if="resourceItems.length !== 0 && activeControl === 'collision'"
          class="pointer-events-auto"
          @close="activeControl = 'none'"
        />

        <!-- modelfilter列表 -->
        <ViewerFiltersModelFilter
          v-if="resourceItems.length !== 0 && activeControl === 'modelFilter'"
          class="pointer-events-auto"
          @close="activeControl = 'none'"
        />

        <!-- modelfilter列表 -->
        <ViewerFiltersSelectCollectiong
          v-if="resourceItems.length !== 0 && activeControl === 'selectCollectiong'"
          class="pointer-events-auto"
          @close="activeControl = 'none'"
        />

        <ViewerExplorerBindCode ref="bindCodeRef" />

        <!-- Empty state -->
        <div v-if="resourceItems.length === 0">
          <div class="flex items-center py-3 px-2">
            <div class="text-sm text-foreground-2">没有加载的模型</div>
            <div>
              <FormButton
                size="xs"
                text
                :icon-left="PlusIcon"
                @click="openAddModel = true"
              >
                添加
              </FormButton>
              <ViewerResourcesAddModelDialog v-model:open="openAddModel" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <ElDialog
      title="智能搜索结果"
      width="500px"
      v-model="visible"
      append-to-body
      :modal="false"
      draggable
      :close-on-click-modal="false"
      class="custom-dialog"
      modal-class="related-drawing"
      @close="visible = false"
    >
      <ElTable
        :data="searchResult"
        v-if="searchResult.length > 0"
        ref="aiTable"
        :height="400"
        size="default"
      >
        <el-table-column type="selection" width="55" />
        <ElTableColumn label="elementId" width="100" prop="elementId">
          <template #default="scope">
            <ElTag type="primary">{{ scope.row.elementId }}</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="category" width="100" prop="category"></ElTableColumn>
        <ElTableColumn label="type" width="160" prop="type"></ElTableColumn>
      </ElTable>
      <ElEmpty
        v-else-if="loading"
        class="loading-empty"
        :image="AiImg"
        description="正在检索模型..."
      ></ElEmpty>
      <ElEmpty
        v-else-if="searchResult.length === 0"
        description="没有搜索到相关构件，修改内容条件以重新搜索"
      ></ElEmpty>
      <template #footer>
        <div class="dialog-footer" v-if="searchResult.length > 0">
          <label>
            共
            <span style="color: #499df2">
              {{ aiTable?.getSelectionRows().length }}
            </span>
            项
          </label>
          <div>
            <ElButton @click="saveCollection" size="default">存为选择集</ElButton>
            <ElButton type="primary" @click="selectElements" size="default">
              选中构件
            </ElButton>
          </div>
        </div>
      </template>
    </ElDialog>
    <DialogTintDialog v-model:visible="showTintDialog" />
  </div>
</template>

<script setup lang="ts">
import AiImg from 'assets/gif/ai-robots.gif'
import { FetchService } from '~~/lib/server/fetch/service'

import {
  CubeIcon,
  ChatBubbleLeftRightIcon,
  ArrowsPointingOutIcon,
  ScissorsIcon,
  PlusIcon,
  SunIcon,
  FunnelIcon
} from '@heroicons/vue/24/outline'
import { Search } from '@element-plus/icons-vue'
import { Nullable } from '@speckle/shared'
import {
  useCameraUtilities,
  useSectionBoxUtilities
} from '~~/lib/viewer/composables/ui'
import {
  onKeyboardShortcut,
  ModifierKeys,
  getKeyboardShortcutTitle
} from '@speckle/ui-components'

import {
  useInjectedViewerLoadedResources,
  useInjectedViewerInterfaceState
} from '~~/lib/viewer/composables/setup'
import { useClipboard } from '@vueuse/core'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { isMobileDevice } from '~~/lib/common/helpers/utils'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'
import { getAllIds } from '~~/lib/viewer/helpers/comments'
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import {
  projectPageQuery,
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { AIQuery, getElementsParameter } from '~~/lib/auth/services/ai'
import { findUsefulIds } from '~~/lib/viewer/helpers/three'
import { useAppStore } from '~/lib/core/helpers/pinia'

const appStore = useAppStore()

const fetchService = new FetchService()

const route = useRoute()
const bindCodeRef = ref()
const AiKeyword = ref('')
const visible = ref(false)
const loading = ref(false)
const aiTable = ref()
const bindCodeVisible = computed(() => {
  return bindCodeRef.value?.visible || false
})
const props = withDefaults(
  defineProps<{
    split: boolean
    preview: boolean
  }>(),
  {
    split: false,
    preview: false
  }
)

watch(
  () => props.split,
  (newVal, oldVal) => {
    if (newVal === false) {
      emit.emit(MessageType.REFRESH_CATEGORY_TREE)
    }
  }
)
const searchResult = ref<Array<any>>([])
const { data: singleCommitId } = await appStore.getResourceId()

const IsMobileDevice = isMobileDevice()
const {
  ui: {
    categoryTreeWidth,
    vjWidth,
    tableHeight,
    treeData,
    isMeasure,
    isMoveEnabled,
    isPackEnabled,
    decomposeObjectIds,
    revitData
  },
  viewer: { instance },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})
const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

// import { Share, Star, User } from '@element-plus/icons-vue'
let lastCategoryTreeWidth = 0
const tourStage = useTourStageState()
const {
  zoomExtentsOrSelection,
  toggleProjection,
  camera: { isOrthoProjection }
} = useCameraUtilities()

const { toggleSectionBox, isSectionBoxEnabled } = useSectionBoxUtilities()

type ActiveControl =
  | 'none'
  | 'models'
  | 'explorer'
  | 'filters'
  | 'discussions'
  | 'tree'
  | 'isStructure'
  | 'showTable'
  | 'coloer'
  | 'collision'
  | 'modelFilter'
  | 'selectCollectiong'
  | 'cloud-code'
const openAddModel = ref(false)

const activeControl = ref<ActiveControl>('models')
const scrollableControlsContainer = ref(null as Nullable<HTMLDivElement>)
const {
  diff: { enabled }
} = useInjectedViewerInterfaceState()

const showTintDialog = ref(false)

const projectId = computed(() => route.params.id as string)
const branchId = computed(() => {
  const matchModel = route.params.modelId
  return matchModel
})
const link = computed(() => `/dacp/${route.params.id}`)
const { result: projectPageResult } = useQuery(
  projectPageQuery,
  () => ({
    id: projectId.value,
    token: (route.query.token as Optional<string>) || null
  }),
  () => ({
    errorPolicy: 'all'
  })
)

const toggleMove = () => {
  isMoveEnabled.value = !isMoveEnabled.value
  instance.selection.toggleGizmo(isMoveEnabled.value)
  isMeasure.value = false
}

const togglePack = () => {
  if (isPackEnabled.value) {
    instance.categorize.compose()
    isPackEnabled.value = false
  } else {
    instance.categorize.decompose(decomposeObjectIds.value['all'])
    isPackEnabled.value = true
  }
}

const testShortcut = ref(
  `测试 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'q'])})`
)

const modelsShortcut = ref(
  `视图 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'm'])})`
)
const discussionsShortcut = ref(
  `讨论 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 't'])})`
)
const zoomExtentsShortcut = ref(
  `缩放 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'Space'])})`
)
const projectionShortcut = ref(
  `正交视角 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'p'])})`
)
const sectionBoxShortcut = ref(
  `剖切 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'b'])})`
)
const tableShortcut = ref(
  `显示/隐藏表格 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'l'])})`
)
const rectPackShortcut = ref(`装箱开关`)

const movingBoxShortcut = ref(`移动开关`)

const structureShortcut = ref(
  `显示/隐藏结构树 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'k'])})`
)

const toggleActiveControl = (control: ActiveControl) => {
  let type = 'none' as ActiveControl
  if (activeControl.value === control) {
    type = 'none'
  } else {
    type = control
  }
  activeControl.value = type
  isMeasure.value = false
  if (control !== 'cloud-code') {
    instance.getRenderer().resetMaterials()
  }
  instance.requestRender()
}

const copyUrl = () => {
  const { copy } = useClipboard({ legacy: true })
  const url = new URL(window.location.href).toString()
  copy(url)
  ElMessage({
    message: '分享链接已复制，即可一键粘贴分享',
    type: 'success'
  })
}

// 反转
const reversal = () => {
  if (hiddenObjectIds.value.length <= 0 || !treeData.value) return
  const hiddenList = hiddenObjectIds.value
  const data: any = getAllIds(treeData.value, 'objId')
  hiddenObjectIds.value = data.filter((item: any) => {
    return !hiddenList.includes(item)
  })
}

// 保存模型快照
const saveTint = () => {
  showTintDialog.value = true
}

const setReview = () => {
  tourStage.value.isReview = !tourStage.value.isReview
}

onKeyboardShortcut([ModifierKeys.AltOrOpt], 'm', () => {
  toggleActiveControl('models')
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], 'e', () => {
  clickIsStructure()
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], 'f', () => {
  toggleActiveControl('filters')
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], ['t'], () => {
  toggleActiveControl('discussions')
})

// Viewer actions kbd shortcuts
onKeyboardShortcut([ModifierKeys.AltOrOpt], ' ', () => {
  trackAndzoomExtentsOrSelection()
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], 'p', () => {
  toggleProjection()
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], 'b', () => {
  sectionBoxClick()
})
onKeyboardShortcut([ModifierKeys.AltOrOpt], 'l', () => {
  clickIsTable()
})

const mp = useMixpanel()
watch(activeControl, (newVal) => {
  mp.track('Viewer Action', { type: 'action', name: 'controls-toggle', action: newVal })
})

const trackAndzoomExtentsOrSelection = () => {
  zoomExtentsOrSelection()
  mp.track('Viewer Action', { type: 'action', name: 'zoom', source: 'button' })
}

const sectionBoxClick = () => {
  toggleSectionBox()
  isMeasure.value = false
}

const trackAndtoggleProjection = () => {
  toggleProjection()
  mp.track('Viewer Action', {
    type: 'action',
    name: 'camera',
    camera: isOrthoProjection ? 'ortho' : 'perspective'
  })
}

watch(isSectionBoxEnabled, (val) => {
  mp.track('Viewer Action', {
    type: 'action',
    name: 'section-box',
    status: val
  })
})

const scrollControlsToBottom = () => {
  // TODO: Currently this will scroll to the very bottom, which doesn't make sense when there are multiple models loaded
  // if (scrollableControlsContainer.value)
  //   scrollToBottom(scrollableControlsContainer.value)
}
const clickIsTable = () => {
  tourStage.value.isShowTable = !tourStage.value.isShowTable
}
const clickIsStructure = () => {
  if (!IsMobileDevice) {
    if (tourStage.value.isStructure) {
      lastCategoryTreeWidth = categoryTreeWidth.value
      categoryTreeWidth.value = 9
    } else {
      categoryTreeWidth.value = lastCategoryTreeWidth
      // tourStage.value.isShowDWG = false
    }
    emit.emit(MessageType.REFRESH_VJ)
  }
  tourStage.value.isStructure = !tourStage.value.isStructure
}

const clickIsShowDWG = () => {
  tourStage.value.isShowDWG = !tourStage.value.isShowDWG
  if (tourStage.value.isShowDWG) {
    if (tourStage.value.isStructure) {
      // lastCategoryTreeWidth = categoryTreeWidth.value
      // categoryTreeWidth.value = 9
      // tourStage.value.isStructure = !tourStage.value.isStructure
    }
  }
}

const maxHeight = computed(() => {
  const offsetHeight = document.body.offsetHeight
  if (tourStage.value.isShowTable) {
    return offsetHeight - tableHeight.value - 130 + 'px'
  } else {
    return offsetHeight - 130 + 'px'
  }
})

const styleComputed = computed(() => {
  if (tourStage.value.isMobileDevice || !tourStage.value.isStructure) {
    return {
      right: '0'
    }
  }
  const right = categoryTreeWidth.value + 12
  return {
    right: right < 0 ? 0 : right + 'px'
  }
})

const styleBottom = computed(() => {
  return {
    left:
      tourStage.value.isShowDWG || props.preview
        ? String((100 - vjWidth.value) / 2) + 'vw'
        : '50vw',
    bottom: tourStage.value.isShowTable ? tableHeight.value + 10 + 'px' : '60px'
  }
})

const submitAi = async () => {
  searchResult.value = []
  loading.value = true
  visible.value = true

  const res = await AIQuery(AiKeyword.value)
  if (res.length) {
    const list = await getElementsParameter({
      streamId: projectId.value,
      commitId: singleCommitId,
      elementIds: res
    })
    searchResult.value = list.map((item) => {
      const { type, category, elementId } = item
      return { type, category, elementId }
    })
    nextTick(() => {
      searchResult.value.forEach((row) => {
        aiTable.value?.toggleRowSelection(row, true)
      })
    })
  }
  loading.value = false
}

const selectElements = () => {
  const objectIds = aiTable.value.getSelectionRows().map((item: any) => {
    return revitData.value.revitId2Id[item.elementId]
  })
  instance.selection.removeSelection()
  instance.selection.selectObjects(objectIds)
}

const saveCollection = () => {
  const nodes = instance.selection.selectedNodes
  const res = nodes.map((node) => {
    const elementId = findUsefulIds(node, revitData.value)
    if (elementId) return elementId
  })

  const elementIds = Array.from(new Set(res)).map((item) => {
    return revitData.value.id2RevitId[item]
  })
  const param = {
    commitIds: commitId,
    streamId: projectId.value,
    elementIds,
    conditions: [],
    modifyUser: 'admin',
    name: '',
    color: '',
    selectIds: []
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/addSelector.do', param).then((res: any) => {
      if (res.code === 200) {
        ElMessage.success('保存成功')
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}
</script>

<style lang="scss">
.related-drawing {
  pointer-events: none;
}

.custom-dialog {
  pointer-events: auto;
  padding: 0;

  header {
    padding: 16px;
    background: linear-gradient(to bottom, #d9e6ff, #fff);

    .el-dialog__title {
      font-size: 20px;
      font-weight: 500;
    }
  }

  .el-dialog__body {
    padding: 0 16px;
  }

  footer {
    padding: 16px;
  }
}

.loading-empty {
  .el-empty__image {
    width: 100px;
    height: 100px;
  }
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
}
</style>
