<template>
  <div style="z-index: 2" class="mapui">
    <CmdBar v-if="curAction == 'free'"></CmdBar>
    <SideBar v-if="curAction == 'free'"></SideBar>
    <AnnoBar v-if="curAction == 'annotataion'"></AnnoBar>
  </div>
</template>

<script lang="ts" setup>
import { onUnmounted, ref, watch } from 'vue'
import { emitter } from '#vjmap/utils/ui'
import CmdBar from '#vjmap/views/MapUI/CmdBar.vue'
import SideBar from '#vjmap/views/MapUI/SideBar.vue'
import AnnoBar from './MapUI/AnnoBar.vue'
const curAction = ref('free') // 当时动作

const changeUiAction = (action: string) => {
  curAction.value = action
}
emitter.on('changeUiAction', changeUiAction)
onUnmounted(() => emitter.off('changeUiAction', changeUiAction))

watch(curAction, (action) => {
  const display = action == 'free' ? '' : 'none'
  const div = document.getElementsByClassName(
    'vjmapgis-control-container'
  )[0] as HTMLElement
  div.style.display = display
})
</script>
<style scoped></style>
