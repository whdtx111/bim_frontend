<template>
  <div class="relative z-30">
    <ViewerControlsButtonToggle flat :active="isPriceTagActive" @click="toggleActive">
      <i class="iconfont icon-biaoqian101"></i>
    </ViewerControlsButtonToggle>

    <Transition
      enter-active-class="transform ease-out duration-300 transition"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-show="isPriceTagActive"
        class="absolute translate-x-0 bottom-14 p-4 bg-white rounded-lg shadow-lg overflow-hidden flex flex-col space-y-4 w-80"
      >
        <!-- 标签页切换 - 分段控制器样式 -->
        <div class="flex bg-gray-200 rounded-lg p-0.5 w-40">
          <button
            :class="[
              'flex-1 px-3 py-1.5 text-xs font-medium rounded',
              activeTab === 'graphic' ? 'text-blue-600 bg-white' : 'text-gray-700'
            ]"
            @click="activeTab = 'graphic'"
          >
            图形标签
          </button>
          <button
            :class="[
              'flex-1 px-3 py-1.5 text-xs font-medium rounded',
              activeTab === 'text' ? 'text-blue-600 bg-white' : 'text-gray-700'
            ]"
            @click="activeTab = 'text'"
          >
            文字标签
          </button>
        </div>

        <!-- 图形标签内容 -->
        <div v-if="activeTab === 'graphic'" class="space-y-3">
          <div class="flex gap-3">
            <button
              v-for="(icon, index) in graphicIcons"
              :key="index"
              :class="[
                'w-12 h-12 rounded-lg border flex items-center justify-center',
                icon.selected ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              ]"
              @click="selectGraphicIcon(index)"
            >
              <img :src="icon.src" :alt="icon.alt" class="w-6" />
            </button>
          </div>
        </div>

        <!-- 文字标签内容 -->
        <div v-if="activeTab === 'text'" class="space-y-3">
          <div class="flex gap-3">
            <button
              v-for="(textLabel, index) in textLabels"
              :key="index"
              :class="[
                'w-12 h-12 rounded-lg border flex items-center justify-center',
                textLabel.selected ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              ]"
              @click="selectTextLabel(index)"
            >
              <div
                class="font-medium px-1.5 py-0.5"
                :style="{
                  backgroundColor: textLabel.color,
                  borderRadius: textLabel.borderradius,
                  color: 'white',
                  fontSize: '10px'
                }"
              >
                {{ textLabel.text }}
              </div>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 标签编辑面板 - 使用Teleport渲染到3D场景容器 -->
    <Teleport to="[data-viewer-renderer]">
      <Transition
        enter-active-class="transform ease-out duration-300 transition"
        enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition ease-in duration-100"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-show="showEditPanel"
          class="absolute p-4 bg-white rounded-lg shadow-lg overflow-hidden flex flex-col space-y-3 w-72 z-50"
          :style="{ top: editPanelPosition.top, right: editPanelPosition.right }"
        >
          <div class="flex items-center justify-between mb-3">
            <div style="width: 10px"></div>
            <h3 class="text-base font-medium text-gray-900 flex-1 panel-title">
              标签设置
            </h3>
            <button
              type="button"
              class="text-gray-900 hover:text-gray-700 transition-colors p-1"
              aria-label="关闭面板"
              @click="closeEditPanel"
            >
              ×
            </button>
          </div>

          <ElForm label-width="80px" size="small" class="label-edit-form">
            <!-- 文字内容 -->
            <ElFormItem label="文字内容">
              <ElInput
                v-model="editingLabel.text"
                placeholder="请输入标签文字"
                clearable
              />
            </ElFormItem>

            <!-- 文字大小 -->
            <ElFormItem label="文字大小">
              <ElInputNumber
                v-model="editingLabel.fontSize"
                :min="8"
                :max="48"
                :step="1"
                controls-position="right"
                style="width: 100%"
              />
            </ElFormItem>

            <!-- 文字颜色 -->
            <ElFormItem label="文字颜色">
              <ElColorPicker
                v-model="editingLabel.color"
                :predefine="colorOptions"
                size="small"
                show-alpha
              />
            </ElFormItem>
          </ElForm>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
import { ViewerEvent, type SelectionEvent } from '@speckle/viewer'
import { Vector3 } from 'three'
import {
  ElMessage,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElColorPicker
} from 'element-plus'

// 导入图片
import tagsBlue from '~/assets/images/label/Tags_Blue.png'
import camera from '~/assets/images/label/camera.png'
import building from '~/assets/images/label/building.png'
import ask from '~/assets/images/label/ask.png'
import human from '~/assets/images/label/human.png'

const isPriceTagActive = ref(false)
const activeTab = ref<'graphic' | 'text'>('graphic')
const viewerState = useInjectedViewer()
const viewer = computed(() => viewerState.instance)

// 编辑面板相关状态
const showEditPanel = ref(false)
const editPanelPosition = ref({
  top: '100px',
  right: '222px'
})
const editingLabel = ref({
  id: '',
  text: '',
  fontSize: 14,
  color: '#2563EB',
  borderradius: '0',
  position: null as Vector3 | null
})

// 颜色选项
const colorOptions = [
  '#2563EB',
  '#FF832B',
  '#10B981',
  '#EF4444',
  '#8B5CF6',
  '#F59E0B',
  '#06B6D4',
  '#84CC16',
  '#F97316',
  '#EC4899',
  '#6366F1',
  '#14B8A6'
]

// 存储所有标签数据
const labelDataMap = ref<
  Map<
    string,
    {
      id: string
      text: string
      fontSize: number
      color: string
      borderradius: string
      position: Vector3
      element: HTMLElement
    }
  >
>(new Map())

// 标签放置状态
const isPlacingLabel = ref(false)
const selectedLabelConfig = ref<{
  type: 'graphic' | 'text'
  icon?: { src: string; alt: string }
  textLabel?: { text: string; color: string; borderradius: string }
} | null>(null)

// 图形标签图标数据
const graphicIcons = ref([
  { src: tagsBlue, alt: '定位标签', selected: false },
  { src: camera, alt: '视频标签', selected: false },
  { src: building, alt: '建筑标签', selected: false },
  { src: ask, alt: '问号标签', selected: false },
  { src: human, alt: '人员标签', selected: false }
])

// 文字标签数据
const textLabels = ref([
  { text: '标签1', selected: false, color: '#2563EB', borderradius: '0' },
  { text: '标签2', selected: false, color: '#FF832B', borderradius: '0' },
  { text: '标签3', selected: false, color: '#2563EB', borderradius: '12px' },
  { text: '标签4', selected: false, color: '#FF832B', borderradius: '12px' }
])

const toggleActive = () => {
  isPriceTagActive.value = !isPriceTagActive.value
}

const selectGraphicIcon = (index: number) => {
  console.log('[标签] 选择图形标签:', index)

  // 重置所有图标为未选中状态
  graphicIcons.value.forEach((icon) => (icon.selected = false))
  // 选中当前图标
  graphicIcons.value[index].selected = true

  // 进入标签放置模式
  selectedLabelConfig.value = {
    type: 'graphic',
    icon: graphicIcons.value[index]
  }

  console.log('[标签] 配置已设置:', selectedLabelConfig.value)
  startLabelPlacement()
}

const selectTextLabel = (index: number) => {
  console.log('[标签] 选择文字标签:', index)

  // 重置所有文字标签为未选中状态
  textLabels.value.forEach((label) => (label.selected = false))
  // 选中当前文字标签
  textLabels.value[index].selected = true

  // 进入标签放置模式
  selectedLabelConfig.value = {
    type: 'text',
    textLabel: textLabels.value[index]
  }

  console.log('[标签] 配置已设置:', selectedLabelConfig.value)
  startLabelPlacement()
}

// 开始标签放置
const startLabelPlacement = () => {
  console.log('[标签] 开始标签放置', { hasViewer: !!viewer.value })

  if (!viewer.value) {
    console.error('[标签] Viewer未初始化')
    ElMessage.error('Viewer未初始化')
    return
  }

  isPlacingLabel.value = true
  // 动态添加事件监听器
  viewer.value.on(ViewerEvent.ObjectClicked, handleLabelPlacement)
  console.log('[标签] 已添加事件监听器')
  ElMessage.info('请点击场景放置标签，按ESC取消')
}

// 退出标签放置模式
const exitLabelPlacement = () => {
  console.log('[标签] 退出标签放置模式')

  if (isPlacingLabel.value && viewer.value) {
    viewer.value.removeListener(ViewerEvent.ObjectClicked, handleLabelPlacement)
    console.log('[标签] 已移除事件监听器')
  }

  // 重置所有标签的选中状态
  graphicIcons.value.forEach((icon) => (icon.selected = false))
  textLabels.value.forEach((label) => (label.selected = false))

  isPlacingLabel.value = false
  selectedLabelConfig.value = null
}

// 标签计数器
let labelIdCounter = 0

// 处理标签放置
const handleLabelPlacement = (event: SelectionEvent | null) => {
  console.log('[标签] handleLabelPlacement 被调用', {
    isPlacingLabel: isPlacingLabel.value,
    hasConfig: !!selectedLabelConfig.value,
    hasEvent: !!event,
    hasViewer: !!viewer.value
  })

  if (!isPlacingLabel.value || !selectedLabelConfig.value || !event) {
    console.log('[标签] 条件不满足，忽略')
    return
  }

  if (!viewer.value) {
    console.error('[标签] Viewer不可用')
    return
  }

  // 获取点击位置
  const intersection = event.hits?.[0]
  console.log('[标签] 点击交点:', intersection)

  if (!intersection || !intersection.point) {
    console.warn('[标签] 未点击到模型表面')
    ElMessage.warning('请点击模型表面')
    return
  }

  const position = new Vector3(
    intersection.point.x as number,
    intersection.point.y as number,
    intersection.point.z as number
  )

  console.log('[标签] 准备创建标签，位置:', position)

  try {
    const labelId = `label_${Date.now()}_${labelIdCounter++}`

    if (
      selectedLabelConfig.value.type === 'graphic' &&
      selectedLabelConfig.value.icon
    ) {
      // 创建图形标签
      console.log('[标签] 创建图形标签')
      const labelElement = createGraphicLabel(selectedLabelConfig.value.icon)
      viewer.value.labelling.add2dLabel(labelId, labelElement, position)
      console.log('[标签] 图形标签创建成功')
      ElMessage.success('标签已创建')
    } else if (
      selectedLabelConfig.value.type === 'text' &&
      selectedLabelConfig.value.textLabel
    ) {
      // 创建文字标签
      console.log('[标签] 创建文字标签')
      const labelElement = createTextLabel(
        selectedLabelConfig.value.textLabel,
        labelId,
        position
      )
      viewer.value.labelling.add2dLabel(labelId, labelElement, position)
      console.log('[标签] 文字标签创建成功')
      ElMessage.success('标签已创建')
    }

    // 放置成功后退出模式
    exitLabelPlacement()
  } catch (error) {
    console.error('[标签] 创建标签失败:', error)
    ElMessage.error('创建标签失败')
  }
}

// 创建图形标签HTML元素
const createGraphicLabel = (icon: { src: string; alt: string }) => {
  const img = document.createElement('img')
  img.src = icon.src
  img.alt = icon.alt
  img.style.cssText = `
    width: 32px;
    cursor: pointer;
    transition: transform 0.2s;
  `
  img.onmouseenter = () => {
    img.style.transform = 'scale(1.2)'
  }
  img.onmouseleave = () => {
    img.style.transform = 'scale(1)'
  }

  return img
}

// 创建文字标签HTML元素
const createTextLabel = (
  textLabel: {
    text: string
    color: string
    borderradius: string
  },
  labelId: string,
  position: Vector3
) => {
  const div = document.createElement('div')
  div.textContent = textLabel.text
  div.style.cssText = `
    padding: 8px 16px;
    background-color: ${textLabel.color};
    color: white;
    border-radius: ${textLabel.borderradius};
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.2s;
  `
  div.onmouseenter = () => {
    div.style.transform = 'scale(1.05)'
  }
  div.onmouseleave = () => {
    div.style.transform = 'scale(1)'
  }

  // 添加点击事件处理
  div.onclick = (e) => {
    e.stopPropagation()
    openEditPanel(
      labelId,
      textLabel.text,
      14,
      textLabel.color,
      textLabel.borderradius,
      position
    )
  }

  // 存储标签数据
  labelDataMap.value.set(labelId, {
    id: labelId,
    text: textLabel.text,
    fontSize: 14,
    color: textLabel.color,
    borderradius: textLabel.borderradius,
    position,
    element: div
  })

  return div
}

// 打开编辑面板
const openEditPanel = (
  labelId: string,
  text: string,
  fontSize: number,
  color: string,
  borderradius: string,
  position: Vector3
) => {
  editingLabel.value = {
    id: labelId,
    text,
    fontSize,
    color,
    borderradius,
    position
  }
  showEditPanel.value = true
}

// 关闭编辑面板
const closeEditPanel = () => {
  showEditPanel.value = false
  editingLabel.value = {
    id: '',
    text: '',
    fontSize: 14,
    color: '#2563EB',
    borderradius: '0',
    position: null
  }
}

// 实时更新标签样式
watch(
  () => [
    editingLabel.value.text,
    editingLabel.value.fontSize,
    editingLabel.value.color
  ],
  () => {
    if (!viewer.value || !editingLabel.value.id) return

    const labelData = labelDataMap.value.get(editingLabel.value.id)
    if (!labelData) return

    // 实时更新标签元素样式
    const element = labelData.element
    element.textContent = editingLabel.value.text
    element.style.backgroundColor = editingLabel.value.color
    element.style.borderRadius = editingLabel.value.borderradius
    element.style.fontSize = `${editingLabel.value.fontSize}px`

    // 更新存储的数据
    labelData.text = editingLabel.value.text
    labelData.fontSize = editingLabel.value.fontSize
    labelData.color = editingLabel.value.color
    labelData.borderradius = editingLabel.value.borderradius
  },
  { deep: true }
)

// 监听ESC键
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    if (isPlacingLabel.value) {
      exitLabelPlacement()
      ElMessage.info('已取消标签放置')
    } else if (showEditPanel.value) {
      closeEditPanel()
    }
  }
}

// 组件挂载时添加键盘监听
onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

// 组件卸载时清理
onUnmounted(() => {
  exitLabelPlacement()
  window.removeEventListener('keydown', handleKeyDown)
})
</script>
<style scoped>
.label-edit-form :deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  line-height: 1.5;
  width: 80px !important;
  padding-right: 12px !important;
}

.label-edit-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.label-edit-form :deep(.el-input__wrapper) {
  border-radius: 4px;
}

.label-edit-form :deep(.el-input-number) {
  width: 100%;
}

.label-edit-form :deep(.el-color-picker) {
  width: 100%;
}

/* 确保标题与表单标签对齐 */
.panel-title {
  margin-left: 0;
  padding-left: 0;
}
</style>
