<!--
 * @description : 
 * @author : Chi11ax
 * @date : 2025-04-16 10:32:28
 * @lastTime : 2025-04-18 16:02:17
 * @LastAuthor : Do not edit
 * @文件路径 : /components/vsleem/vlseem.vue
-->

<template>
  <div class="vsleem-container">
    <div class="vsleem-realsee">
      <Scene
        ref="sceneElRef"
        :basicRealsee="basicRealsee"
        :referRealsee="referRealsee"
        @basic-viewer-ready="handleReady"
        @refer-viewer-position-updated="handlepositionupdated"
        @select-point="handlePointSelect"
        @basic-map-select-point="handlePointChange"
        @refer-viewer-mousedown="handleMouseDown"
        :showDragger="false"
        :showSpeed="false"
      >
        <template #map-left>测试</template>
      </Scene>
    </div>
  </div>
</template>
<script setup lang="ts">
// 导入必要的依赖
import { ref, unref, computed } from 'vue'
import '@vsleem/realsee/es/style.css'
import { Scene } from '@vsleem/realsee'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { log } from 'vxe-table'
// 定义组件事件
const emit = defineEmits(['ready'])

const { instance: viewer } = useInjectedViewer()

// 定义组件属性
const sceneElRef = ref()
const searchInfo = ref({
  projectId: '3078', // 项目ID
  buildId: '6879', // 建筑ID
  floorId: '37907', // 楼层ID
  patrolId: '244ae450f23799249973dd32e0e91ac2' // 巡检ID
})

const realseeSetting = ref({})
const map = ref({})

const basicRealsee = computed(() => {
  return {
    searchInfo: unref(searchInfo),
    realseeSetting: unref(realseeSetting),
    map: unref(map),
    marker: {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      handleMarkerFn: () => {}
    }
  }
})

const referRealsee = computed(() => {
  return {
    searchInfo: unref(searchInfo)
  }
})

function handleReady() {
  const basic = unref(sceneElRef)?.getBasicRealsee()
  const selection = basic?.getSelection()
  console.info(basic)
  console.info(selection)
  emit('ready')
}

const handlepositionupdated = (e: any) => {
  // 处理位置更新事件
  console.log(e)
  const basic = unref(sceneElRef)?.getBasicRealsee()
  const viewer = basic?.getViewer()
  console.log(viewer)
}

const handlePointSelect = (point: any) => {
  console.log(point)
}
const handleGetOptions = (e: any) => {
  console.log(e)
}
const handlePointChange = (point: any) => {
  console.log(point)
  const origin = { x: 960, y: 1320 }
  const v2 = {
    x: point.x - origin.x,
    y: point.y - origin.y
  }
  console.log(v2)

  viewer.diagramModelLinkage.recevieV2ToZoom(v2)
}
const handleMouseDown = (e: any) => {
  console.log(e)
}
</script>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}

.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}

.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}

.vsleem-realsee {
  width: 100%;
  height: 100%;
}
.vsleem-container {
  height: calc(100vh - 6rem);
  margin-top: 6rem;
  background: #022b4f;
  width: calc(-220px + 50vw);
  float: right;
  position: relative;
  right: 220px;
  z-index: 999;
}
</style>
