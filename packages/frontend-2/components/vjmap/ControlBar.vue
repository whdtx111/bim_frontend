<template>
  <div class="info" style="min-width: 120px">
    <div class="input-item" @click="showHideScaleControl">
      <label class="chbox">
        <input type="checkbox" />
        比例尺
      </label>
    </div>
    <div class="input-item" @click="showHideNavigationControl">
      <label class="chbox">
        <input type="checkbox" />
        导航条
      </label>
    </div>
    <div class="input-item" @click="showHideFullScreenControl">
      <label class="chbox">
        <input type="checkbox" />
        全屏
      </label>
    </div>
    <div class="input-item" @click="showHideMousePositionControl">
      <label class="chbox">
        <input type="checkbox" />
        鼠标位置
      </label>
    </div>
    <div class="input-item" @click="showHideDrawControl">
      <label class="chbox">
        <input type="checkbox" />
        绘图控件
      </label>
    </div>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import { useNuxtApp } from '#app'

const getMap = inject('getMap')
const scaleControl = ref(null)
const navigationControl = ref(null)
const fullScreenControl = ref(null)
const mousePositionControl = ref(null)
const drawControl = ref(null)

function showHideScaleControl() {
  const { $vjmap } = useNuxtApp()
  const map = getMap()
  if (!map) return
  if (!scaleControl.value) {
    scaleControl.value = new $vjmap.ScaleControl()
    map.addControl(scaleControl.value, 'bottom-left')
  } else {
    map.removeControl(scaleControl.value)
    scaleControl.value = null
  }
}

function showHideNavigationControl() {
  const { $vjmap } = useNuxtApp()
  const map = getMap()
  if (!navigationControl.value) {
    navigationControl.value = new $vjmap.NavigationControl()
    map.addControl(navigationControl.value, 'top-right')
  } else {
    map.removeControl(navigationControl.value)
    navigationControl.value = null
  }
}

function showHideFullScreenControl() {
  const { $vjmap } = useNuxtApp()
  const map = getMap()
  if (!fullScreenControl.value) {
    fullScreenControl.value = new $vjmap.FullscreenControl()
    map.addControl(fullScreenControl.value, 'bottom-right')
  } else {
    map.removeControl(fullScreenControl.value)
    fullScreenControl.value = null
  }
}

function showHideMousePositionControl() {
  const { $vjmap } = useNuxtApp()
  const map = getMap()
  if (!mousePositionControl.value) {
    mousePositionControl.value = new $vjmap.MousePositionControl()
    map.addControl(mousePositionControl.value, 'top-left')
  } else {
    map.removeControl(mousePositionControl.value)
    mousePositionControl.value = null
  }
}

async function showHideDrawControl() {
  const { $vjmap } = useNuxtApp()
  const map = getMap()
  if (!drawControl.value) {
    // Assuming `vjdraw` is globally available (e.g., from a CDN)
    // You might need to adjust this part based on how `vjdraw` is included in your project
    if (typeof vjdraw !== 'object') {
      await $vjmap.addScript([
        {
          src: 'https://vjmap.com/demo/js/plugins/vjdraw.min.js'
        },
        {
          src: 'https://vjmap.com/demo/js/plugins/vjdraw.min.css'
        }
      ])
    }

    const draw = new vjdraw.Draw({
      modes: vjdraw.modes,
      styles: vjdraw.SnapModeDrawStyles,
      userProperties: true,
      snap: true,
      snapOptions: {
        snapPx: 15,
        snapToMidPoints: true,
        snapVertexPriorityDistance: 0.0025
      },
      guides: true
    })

    drawControl.value = new vjdraw.DrawBar({ draw })
    map.addControl(drawControl.value, 'top-right')
  } else {
    map.removeControl(drawControl.value)
    drawControl.value = null
  }
}
</script>

<style scoped>
.info {
  padding: 12px;
  margin-bottom: 1rem;
  border-radius: 2px;
  position: fixed;
  top: 8px;
  background-color: #fff;
  width: auto;
  min-width: 150px;
  border-width: 0;
  right: 60px;
  box-shadow: 0px 2px 6px 0px rgba(97, 113, 166, 0.2);
}
.input-item {
  position: relative;
  display: -ms-flexbox;
  display: flex;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  -ms-flex-align: center;
  align-items: center;
  width: 100%;
}
.chbox {
  position: relative;
  cursor: pointer;
  margin-bottom: 14px;
  font-size: 14px;
}
input[type='checkbox'],
input[type='radio'] {
  box-sizing: border-box;
  padding: 0;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  padding: 0;
  margin: 0 0.5rem 0 0;
}
</style>
