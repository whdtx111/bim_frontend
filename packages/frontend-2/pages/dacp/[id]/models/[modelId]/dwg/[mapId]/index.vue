<template>
  <ViewerPostSetupWrapper>
    <div class="absolute top-0 left-0 w-screen h-screen">
      <ClientOnly>
        <!-- Sidebar sketches -->
        <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerControls class="z-20" :split="!isSplit" :preview="true" />
        </Transition>
        <!-- <Transition
          enter-from-class="opacity-0"
          enter-active-class="transition duration-1000"
        >
          <ViewerBar class="z-20" :name="projects?.name" />
        </Transition> -->
        <div class="w-full h-full" @mouseup="handleBoxUp">
          <div
            v-if="isSplit"
            class="inline-block h-full special-gradient relative"
            :style="{ width: `calc(${100 - rightWidth}%)` }"
          >
            <template v-if="isBind">
              <ViewerPreviewBase :right-width="rightWidth" />
              <!-- 左侧按钮 -->

              <Transition
                enter-from-class="opacity-0"
                enter-active-class="transition duration-1000"
              >
                <ViewerAnchoredPoints />
              </Transition>

              <!-- Global loading bar -->
              <ViewerLoadingBar class="z-20" />

              <!-- Sidebar sketches -->
              <!-- <Transition
                enter-from-class="opacity-0"
                enter-active-class="transition duration-1000"
              >
                <ViewerControls class="z-20" />
              </Transition> -->
              <!-- Viewer Object Selection Info Display -->
              <!-- 右边弹窗 -->
              <Transition
                enter-from-class="opacity-0"
                enter-active-class="transition duration-500"
              >
                <ViewerSelectionSidebar class="z-20 pt-1" />
              </Transition>
              <!-- Shows up when filters are applied for an easy return to normality -->
              <ViewerGlobalFilterReset class="z-20" />
            </template>
            <template v-else>
              <div class="w-full h-full absolute flex items-center justify-center">
                <div>
                  <ElEmpty>
                    <template #image>
                      <img src="~~/assets/images/empty-model.png" alt="" />
                    </template>
                    <template #description>
                      <span class="text-slate-400 text-sm">文件还没有关联模型</span>
                    </template>
                    <ElButton type="primary" size="default" @click="handleRelation">
                      关联模型
                    </ElButton>
                  </ElEmpty>
                </div>
              </div>
            </template>
          </div>
          <Transition
            v-if="isSplit"
            enter-from-class="opacity-0"
            enter-active-class="transition duration-500"
          >
            <DacpTable class="z-20" />
          </Transition>
          <div
            class="h-full relative inline-flex flex-row"
            :style="{ width: `calc(${rightWidth}%)` }"
          >
            <div v-if="isSplit" class="dwg-resizer" @mousedown="startResize"></div>
            <div
              class="absolute z-40 flex h-screen flex-col space-y-2 bg-green-300/0 px-2 pt-[7.2rem]"
              style="left: 15px"
            >
              <ViewerControlsButtonToggle
                class="!bg-white"
                v-for="(item, index) in activeControl"
                v-tippy="item.tippy"
                :active="item.isActive"
                @click="toggleActiveControl(index)"
              >
                <i
                  :class="['iconfont', item.icon]"
                  style="font-size: 16px; color: #333333"
                ></i>
              </ViewerControlsButtonToggle>
            </div>

            <div class="inline-block w-full h-full special-gradient">
              <VjmapPreview :map-id="mapId" :width="rightWidth" :is-split="isSplit" />
            </div>
          </div>
        </div>
        <ViewerLoadingBar class="z-20" />
        <DialogRelationDialog
          v-model:open="isOpen"
          :dwg-id="mapId"
          @bind="handleBind"
        />
      </ClientOnly>
    </div>
  </ViewerPostSetupWrapper>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { useQuery } from '@vue/apollo-composable'
import { projectPageQuery } from '~~/lib/projects/graphql/queries'
import { useSetupViewer } from '~~/lib/viewer/composables/setup'
import { Optional } from '@speckle/shared'
import { useMixpanel } from '~~/lib/core/composables/mp'
import {
  onKeyboardShortcut,
  ModifierKeys,
  getKeyboardShortcutTitle
} from '@speckle/ui-components'

import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const mapId = computed(() => route.params.mapId as string)

// type ActiveControl =
// | 'none'
// | 'draw'
// | 'split'

interface ActiveControl {
  id: number
  name: string
  isActive: boolean
  tippy: string
  icon: string
  cb?: () => void
}
const navActive = useState('navActive')
const tourStage = useTourStageState()

definePageMeta({
  layout: 'viewer',
  middleware: ['require-valid-project'],
  pageTransition: false, // NOTE: transitions fuck viewer up
  layoutTransition: false,
  key: '/projects/:id/models/resources' // To prevent controls flickering on resource url param changes
})

const route = useRoute()

const startWidth = ref(0)
const startX = ref(0)
const MAX_VJ_WIDTH = 80
const MIN_VJ_WIDTH = 40
const rightWidth = ref(100)

const isSplit = ref<boolean>(false)
const isBind = computed(() => {
  return route.params.modelId !== 'null'
})
const isOpen = ref<boolean>(false)

const projectId = computed(() => route.params.id as string)
const fileId = computed(() => route.params.fileId)

const state = useSetupViewer({
  projectId
})
const vjWidth = ref('49vw')

graphql(`
  fragment ModelPageProject on Project {
    id
    createdAt
    name
  }
`)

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

const activeControl = ref<ActiveControl[]>([
  // { id: 1, name: 'draw', isActive: true, tippy: '图纸', icon: 'icon-tuzhiziliao' },
  {
    id: 2,
    name: 'split',
    isActive: false,
    tippy: '分屏',
    icon: 'icon-split-screen',
    cb() {
      isSplit.value = !isSplit.value
      nextTick(() => {
        emit.emit(MessageType.REFRESH_3DView)
      })
    }
  }
])

const handleRelation = () => {
  isOpen.value = true
}

const toggleActiveControl = (index: number) => {
  activeControl.value[index].isActive = !activeControl.value[index].isActive
  if (typeof activeControl.value[index]?.cb === 'function') {
    activeControl.value[index]?.cb()
  }
}

let isResize = false
let clientWidth: number
let clientHeight: number

const handleBoxUp = () => {
  isResize = false
}

const zoomExtentsShortcut = ref(
  `缩放 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'Space'])})`
)

// Viewer actions kbd shortcuts
onKeyboardShortcut([ModifierKeys.AltOrOpt], ' ', () => {
  trackAndzoomExtentsOrSelection()
})

const mp = useMixpanel()

const trackAndzoomExtentsOrSelection = () => {
  // zoomExtentsOrSelection()
  mp.track('Viewer Action', { type: 'action', name: 'zoom', source: 'button' })
}

const projects = computed(() => projectPageResult?.value?.project)

watch(
  isSplit,
  (newVal) => {
    if (newVal === false) {
      rightWidth.value = 100
    } else {
      rightWidth.value = 50
    }
  },
  { immediate: true }
)

onMounted(() => {
  navActive.value = 1
  clientWidth = document.body.clientWidth
  clientHeight = document.body.clientHeight
})

onUnmounted(() => {
  stopResize()
})

const startResize = (event) => {
  const viewportWidth = window.innerWidth // 获取视口宽度
  startX.value = (event.pageX / viewportWidth) * 100 // 转换初始X为vw
  startWidth.value = rightWidth.value // startWidth使用vw，直接赋值
  document.documentElement.addEventListener('mousemove', doResize)
  document.documentElement.addEventListener('mouseup', stopResize)
}

const doResize = (event) => {
  window.getSelection()?.removeAllRanges()

  const viewportWidth = window.innerWidth // 获取视口宽度
  const currentX = (event.pageX / viewportWidth) * 100 // 当前鼠标位置转换为vw
  const diffVw = currentX - startX.value // 计算vw单位下的差值

  let newWidthVw = startWidth.value - diffVw // 使用vw单位计算新宽度

  // 应用最大宽度限制
  if (newWidthVw > MAX_VJ_WIDTH) {
    newWidthVw = MAX_VJ_WIDTH
  } else if (newWidthVw < MIN_VJ_WIDTH) {
    newWidthVw = MIN_VJ_WIDTH // 添加最小宽度限制
  }
  rightWidth.value = newWidthVw // 直接更新vjWidth为新的vw值
}

const stopResize = () => {
  document.documentElement.removeEventListener('mousemove', doResize)
  document.documentElement.removeEventListener('mouseup', stopResize)
  emit.emit(MessageType.REFRESH_3DView)
  emit.emit(MessageType.REFRESH_VJ)
}
</script>
<style lang="scss" scoped>
.resizer {
  width: 7px; /* Width of the resizer */
  height: 100%;

  /* background-color: darkgray; */
  cursor: col-resize; /* Cursor changes to indicate resizing */
  /* Place the resizer on the left side */
  z-index: 999;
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

.dwg-resizer {
  width: 6px; /* Width of the resizer */
  height: 100%;
  margin-top: 5px;
  background-color: darkgray;
  cursor: col-resize; /* Cursor changes to indicate resizing */
  order: 1; /* Place the resizer on the left side */
  z-index: 1;
  position: absolute;
}
</style>
