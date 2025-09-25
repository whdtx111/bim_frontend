<template>
  <Popover as="div" class="relative z-30">
    <PopoverButton v-slot="{}" as="template">
      <ViewerControlsButtonToggle
        flat
        secondary
        :active="isPriceTagActive"
        @click="toggleActive"
      >
        <img
          v-show="!isPriceTagActive"
          src="~~/assets/images/tag.svg"
          class="h-4 w-4"
          alt="价格标签"
        />
        <img
          v-show="isPriceTagActive"
          src="~~/assets/images/label.png"
          class="h-4 w-4"
          alt="价格标签"
        />
      </ViewerControlsButtonToggle>
    </PopoverButton>
    <Transition
      enter-active-class="transform ease-out duration-300 transition"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <PopoverPanel
        class="absolute translate-x-0 bottom-20 p-4 bg-white rounded-lg shadow-lg overflow-hidden flex flex-col space-y-4 w-80"
      >
        <!-- 标签页切换 - 分段控制器样式 -->
        <div class="flex bg-gray-200 rounded-lg p-0.5">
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
                'px-4 py-2 text-sm font-medium',
                textLabel.selected ? 'text-white' : 'text-gray-700'
              ]"
              :style="{
                backgroundColor: textLabel.color,
                borderRadius: textLabel.borderradius,
                border: textLabel.selected ? 'none' : '1px solid #d1d5db'
              }"
              @click="selectTextLabel(index)"
            >
              {{ textLabel.text }}
            </button>
          </div>
        </div>
      </PopoverPanel>
    </Transition>
  </Popover>
</template>

<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { ref } from 'vue'

// 导入图片
import tagsBlue from '~/assets/images/label/Tags_Blue.png'
import camera from '~/assets/images/label/camera.png'
import building from '~/assets/images/label/building.png'
import ask from '~/assets/images/label/ask.png'
import human from '~/assets/images/label/human.png'

const isPriceTagActive = ref(false)
const activeTab = ref<'graphic' | 'text'>('graphic')

// 图形标签图标数据
const graphicIcons = ref([
  { src: tagsBlue, alt: '定位标签', selected: true },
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
  // 重置所有图标为未选中状态
  graphicIcons.value.forEach((icon) => (icon.selected = false))
  // 选中当前图标
  graphicIcons.value[index].selected = true
}

const selectTextLabel = (index: number) => {
  // 重置所有文字标签为未选中状态
  textLabels.value.forEach((label) => (label.selected = false))
  // 选中当前文字标签
  textLabels.value[index].selected = true
}
</script>
