<template>
  <div
    class="resizable top-[3.5rem]"
    :style="{
      width: categoryTreeWidth + 'px',
      bottom:
        tourState.isShowTable || tourState.isShowModelExcelTable
          ? tableHeight + 0 + 'px'
          : IsMobileDevice
          ? '280px'
          : '0px',
      top: IsMobileDevice ? '110px' : '56px'
    }"
  >
    <div
      :style="{
        width: '100%'
      }"
      :class="` simple-scrollbar top-[3.5rem] right-0 rounded-md overflow-y-auto shadow transition bg-slate-200 translate-x-0 opacity-100 flex flex-col`"
    >
      <ElTabs
        v-model="activeName"
        class="ml-[1px] flex-1 simple-scrollbar h-full flex flex-col bg-slate-200"
        :style="{ height: `calc(100% - ${attributeHeight}px)` }"
        type="border-card"
        stretch
      >
        <ElTabPane label="模型" name="1" class="h-full">
          <div
            ref="scrollableControlsContainer"
            :class="`simple-scrollbar z-10 simple-scrollbar transition h-full flex flex-col ${
              activeControl !== 'none'
                ? 'translate-x-0 opacity-100'
                : '-translate-x-[100%] opacity-0'
            }`"
          >
            <KeepAlive>
              <ViewerExplorerCategoryTree :is-visible="activeName === '1'" />
            </KeepAlive>

            <!-- Empty state -->
            <div v-if="resourceItems.length === 0">
              <div class="flex items-center py-3 px-2">
                <div class="text-sm text-foreground-2">没有加载模型。</div>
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
            <!-- 属性面板 -->
            <div
              v-if="objectsLimited.length"
              class="bg-white"
              :style="{
                maxHeight: attributeHeight + 'px'
              }"
            >
              <div class="resizer-h" @mousedown="startResizeH" />

              <div
                class="h-full space-y-1 pt-1 px-1 pt-1 overflow-y-auto simple-scrollbar"
              >
                <ViewerSelectionObjectNew
                  v-for="object in objectsLimited"
                  :key="(object.id as string)"
                  :object="object"
                  :unfold="false"
                  :root="true"
                />
              </div>
            </div>
          </div>
        </ElTabPane>
        <ElTabPane label="结构" name="5" class="h-full">
          <div
            ref="scrollableControlsContainer"
            :class="`simple-scrollbar z-10 simple-scrollbar transition h-full flex flex-col ${
              activeControl !== 'none'
                ? 'translate-x-0 opacity-100'
                : '-translate-x-[100%] opacity-0'
            }`"
          >
            <KeepAlive>
              <ViewerExplorerAssemblyTree
                ref="assemblyTreeRef"
                :is-visible="activeName === '5'"
                v-bind="$attrs"
              />
            </KeepAlive>
            <!-- 属性面板 -->
            <div
              v-if="partPropertiesList.length"
              class="bg-white"
              :style="{
                maxHeight: attributeHeight + 'px'
              }"
            >
              <div class="resizer-h" @mousedown="startResizeH" />

              <div class="h-full space-y-1 pt-1 px-1 overflow-y-auto simple-scrollbar">
                <ViewerSelectionObjectNew
                  v-for="object in partPropertiesList"
                  :key="(object.id as string)"
                  :object="object"
                  :unfold="false"
                  :root="true"
                />
              </div>
            </div>
          </div>
        </ElTabPane>
        <!--        <ElTabPane label="对象" name="2" class="h-full">
          <div class="h-full overflow-y-auto simple-scrollbar">
            <ViewerExplorerFilters :filters="allFilters || []" />
          </div>
        </ElTabPane>-->
        <ElTabPane label="分类" name="3" class="h-full">
          <div
            ref="scrollableControlsContainer"
            :class="`h-full simple-scrollbar z-10 mb-4 simple-scrollbar overflow-y-auto px-[2px] py-[2px] transition ${
              activeControl !== 'none'
                ? 'translate-x-0 opacity-100'
                : '-translate-x-[100%] opacity-0'
            }`"
          >
            <div
              v-show="resourceItems.length !== 0 && activeControl === 'explorer'"
              class="h-full"
            >
              <KeepAlive>
                <ViewerExplorerNew
                  class="pointer-events-auto"
                  @close="activeControl = 'none'"
                />
              </KeepAlive>
            </div>

            <!-- Empty state -->
            <div v-if="resourceItems.length === 0">
              <div class="flex items-center py-3 px-2">
                <div class="text-sm text-foreground-2">没有加载模型。</div>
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
        </ElTabPane>
        <!--        <ElTabPane label="图层" name="4" disabled>图层</ElTabPane>-->
      </ElTabs>
    </div>
    <div v-if="!IsMobileDevice" class="resizer" @mousedown="startResize">
      <!-- <ElButton>
        <img
          src="~/assets/images/tree_unfold.svg"
          alt="tree unfold"
          class="resize-button"
          width="20"
        />
      </ElButton> -->
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { PlusIcon } from '@heroicons/vue/24/outline'

import { onKeyStroke } from '@vueuse/core'
import {
  useInjectedViewerState,
  useInjectedViewerLoadedResources,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import {
  familySelectionMode,
  partTreeDataRef
} from '~/lib/viewer/composables/setup/selection'
import { getTargetObjectIds } from '~~/lib/object-sidebar/helpers'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'
import { uniqWith } from 'lodash-es'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { isMobileDevice } from '~~/lib/common/helpers/utils'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { mountMap } from '@vjmap-vue3/core/src/components/MapView/Map'

const emits = defineEmits(['tab-change'])
const tourState = useTourStageState()
const IsMobileDevice = isMobileDevice()
type ActiveControl = 'none' | 'models' | 'explorer' | 'filters' | 'discussions'
const activeName = ref('1')
const openAddModel = ref(false)
const activeControl = ref<ActiveControl>('explorer')
const { resourceItems } = useInjectedViewerLoadedResources()

const fetchService = new FetchService()
const appStore = useAppStore()
const route = useRoute()
const {
  metadata: { availableFilters: allFilters }
} = useInjectedViewer()

const {
  ui: { diff, categoryTreeWidth, attributeHeight, minattributeHeight, tableHeight }
} = useInjectedViewerState()
const { objects, clearSelection, clearSelectionWithViewer, setSelectionFromObjectIds } =
  useSelectionUtilities()

const { showObjects } = useFilterUtilities()

const itemCount = ref(42)
const SIDEBAR_MAX_WIDTH = 600

const startX = ref(0)
const startY = ref(0)
const startWidth = ref(0)
const startHieght = ref(0)
// const width = ref(262) // 初始宽度

const assemblyTreeRef = ref()

// 获取构件树数据的函数
const handleGetPartTreeData = async () => {
  try {
    const { id: streamId } = route.params
    const { data: commitId } = (await appStore.getResourceId()) as any
    const params = {
      streamId,
      commitId
    }
    const { code, data } = (await fetchService.get(
      '/bff/psql/assembly/tree',
      params
    )) as any

    if (code === 200) {
      console.log('成功获取构件树数据:', data)
      console.log('数据长度:', data?.length || 0)

      // 打印前几个数据项查看结构
      if (data && data.length > 0) {
        console.log('数据结构示例 - 前3项:', data.slice(0, 3))
      }

      return data
    }
  } catch (error) {
    console.error('获取构件树数据失败:', error)
  }
  return []
}

const startResizeH = (event: MouseEvent) => {
  startY.value = event.pageY
  startHieght.value = attributeHeight.value
  document.documentElement.addEventListener('mousemove', doResizeH)
  document.documentElement.addEventListener('mouseup', stopResizeH)
}

const doResizeH = (event: MouseEvent) => {
  window ? window.getSelection()?.removeAllRanges() : document.selection?.empty()
  attributeHeight.value = Math.max(
    minattributeHeight.value,
    startHieght.value - event.pageY + startY.value
  )
}

const stopResizeH = () => {
  document.documentElement.removeEventListener('mousemove', doResizeH)
  document.documentElement.removeEventListener('mouseup', stopResizeH)
}

const startResize = (event: MouseEvent) => {
  startX.value = event.pageX
  startWidth.value = categoryTreeWidth.value
  document.documentElement.addEventListener('mousemove', doResize)
  document.documentElement.addEventListener('mouseup', stopResize)
}

const doResize = (event: MouseEvent) => {
  window ? window.getSelection()?.removeAllRanges() : document.selection?.empty()
  categoryTreeWidth.value = Math.min(
    SIDEBAR_MAX_WIDTH,
    startWidth.value - event.pageX + startX.value
  )
}

const stopResize = () => {
  document.documentElement.removeEventListener('mousemove', doResize)
  document.documentElement.removeEventListener('mouseup', stopResize)
  emit.emit(MessageType.REFRESH_VJ)
  emit.emit(MessageType.REFRESH_3DView)
}

const objectsUniqueByAppId = computed(() => {
  if (!diff.enabled.value) return objects.value
  return uniqWith(objects.value, (a, b) => {
    return a.applicationId === b.applicationId
  })
})

const objectsLimited = computed(() => {
  // return objectsUniqueByAppId.value.slice(0, itemCount.value)
  return objectsUniqueByAppId.value
})

const partPropertiesList = computed(() => {
  const partTreeSelect = assemblyTreeRef.value?.handleGetTreeCurrentSelect()
  if (partTreeSelect) {
    return objects.value.filter((item: any) => partTreeSelect.objId === item.id)
  }
  return []
})

const allTargetIds = computed(() => {
  const ids = []
  for (const obj of objects.value) {
    ids.push(...getTargetObjectIds(obj))
  }

  return ids
})

const mp = useMixpanel()

showObjects(allTargetIds.value)
mp.track('Viewer Action', {
  type: 'action',
  name: 'selection',
  action: 'show'
})

onKeyStroke('Escape', () => {
  // Cleareance of any vis/iso state coming from here should happen in clearSelection()
  // Note: we're not using the trackAndClearSelection method beacuse
  // we want to track whether people press buttons or keys
  clearSelectionWithViewer()
  mp.track('Viewer Action', {
    type: 'action',
    name: 'selection',
    action: 'clear',
    source: 'keypress-escape'
  })
})

watch(
  () => activeName.value,
  async (newValue, oldValue) => {
    // 进入结构Tab
    if (newValue === '5') {
      // 进入结构Tab时清除选择状态
      clearSelectionWithViewer()
      console.log('进入结构Tab - 重置选择状态')

      familySelectionMode.value = true

      // 直接调用API获取构件树数据
      const data = await handleGetPartTreeData()
      partTreeDataRef.value = data

      console.log('进入结构Tab - 启用家族选择模式')
      console.log('设置的构件树数据长度:', partTreeDataRef.value.length)
    }
    // 离开结构Tab
    else if (oldValue === '5') {
      // 离开结构Tab时清除选择状态
      clearSelectionWithViewer()
      console.log('离开结构Tab - 重置选择状态')

      familySelectionMode.value = false
      partTreeDataRef.value = []

      console.log('离开结构Tab - 禁用家族选择模式')
    }
  }
)
// 组件卸载时清理
onUnmounted(() => {
  familySelectionMode.value = false
  partTreeDataRef.value = []
})

onMounted(() => {
  /*setTimeout(() => {
    categoryTreeWidth.value = 220
  }, 100)*/
})
</script>
<style scoped>
.resizable {
  height: auto;
  position: fixed;
  right: 0;
  display: flex;
}

.resizable-height {
  width: 100%;
  /* position: fixed; */
  right: 0;
  bottom: 0;
}

.resizer {
  width: 7px; /* Width of the resizer */
  height: 100%;

  /* background-color: darkgray; */
  cursor: col-resize; /* Cursor changes to indicate resizing */
  order: 1; /* Place the resizer on the left side */
  z-index: 999;
  position: absolute;
}

.resizer-h {
  width: 100%;
  height: 6px;
  background-color: #e5e7eb;
  cursor: row-resize; /* Cursor changes to indicate resizing */
  order: 1; /* Place the resizer on the left side */
  z-index: 999;
  position: relative;
}

.resize-button {
  position: absolute;
  min-width: 20px;
  height: auto;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
}

:deep .el-tabs__content {
  padding: 0 !important;
  height: 100% !important;
}
</style>
