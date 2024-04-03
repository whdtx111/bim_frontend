<template>
  <div class="input-card">
    <div class="input-item">
      <button class="btn" :disabled="isAddMarkers" @click="addMarkers">
        添加随机点标记
      </button>
      <button class="btn" :disabled="isAddRoute" @click="addRoutes">
        添加随机路径动画
      </button>
    </div>
    <div class="input-item">
      <button class="btn" :disabled="isFillExtrusion" @click="vectorStyleFillExtrusion">
        矢量数据图层拉伸
      </button>
      <button class="btn" :disabled="isAddMesh" @click="vectorStyleQueryAddMesh">
        查询数据并绘制物件
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TextMarker from '~~/components/vjmap/TextMarker'
import { useNuxtApp } from '#app'

const isAddMarkers = ref(false)
const isAddRoute = ref(false)
const isFillExtrusion = ref(false)
const isAddMesh = ref(false)

const getMap = inject('getMap') // 假设getMap是通过provide/inject提供的

const addMarkers = () => {
  const nuxtApp = useNuxtApp()
  if (isAddMarkers.value) return
  isAddMarkers.value = true
  const map = getMap()
}

const addRoutes = async () => {
  const nuxtApp = useNuxtApp()
  if (isAddRoute.value) return
  isAddRoute.value = true
  const map = getMap()
  // addRoutes的逻辑代码...
}

const vectorStyleFillExtrusion = () => {
  const nuxtApp = useNuxtApp()
  if (isFillExtrusion.value) return
  isFillExtrusion.value = true
  const map = getMap()
  // vectorStyleFillExtrusion的逻辑代码...
}

const vectorStyleQueryAddMesh = async () => {
  const nuxtApp = useNuxtApp()
  if (isAddMesh.value) return
  isAddMesh.value = true
  const map = getMap()
  // vectorStyleQueryAddMesh的逻辑代码...
}
</script>

<style>
.custom-popup .vjmapgis-popup-content {
  background-color: #a0ffa0;
}

.custom-popup .vjmapgis-popup-tip {
  border-top-color: #a0ffa0;
}

.input-card {
  display: flex;
  flex-direction: column;
  min-width: 276px;
  overflow-wrap: break-word;
  background-color: rgb(255, 255, 255);
  background-clip: border-box;
  min-height: 64px;
  border-width: 0px;
  border-radius: 2px;
  box-shadow: rgba(97, 113, 166, 0.2) 0px 2px 6px 0px;
  position: fixed;
  bottom: 10px;
  right: 50px;
  flex: 1 1 auto;
  padding: 12px;
}

.input-card > li {
  list-style: none;
}
.input-item {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
}

.btn {
  display: inline-block;
  font-weight: 400;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  user-select: none;
  border: 1px solid rgb(0, 55, 228);
  transition: color 0.15s ease-in-out 0s, background-color 0.15s ease-in-out 0s,
    border-color 0.15s ease-in-out 0s, box-shadow 0.15s ease-in-out 0s;
  background-color: transparent;
  background-image: none;
  color: rgb(0, 55, 228);
  line-height: 1.5;
  border-radius: 4px;
  appearance: button;
  cursor: pointer;
  min-width: 120px;
  min-height: 36px;
  box-sizing: border-box;
  font-size: 14px;
  margin-right: 8px;
  margin-top: 8px;
  margin-left: 18px;
}

.btn:nth-child(2n) {
  margin-right: 0px;
}

.btn-active {
  color: rgb(255, 255, 255);
  background-color: rgb(0, 55, 228);
  border-color: rgb(0, 55, 228);
}

.mr0 {
  margin-right: 0px;
}

.btn-full {
  width: 100%;
}

.btn:hover {
  color: rgb(255, 255, 255);
  background-color: rgb(0, 55, 228);
  border-color: rgb(0, 55, 228);
}

.btn:hover {
  text-decoration: none;
}
</style>
