<template>
  <ContextMenu
    v-model:show="rightMenushow"
    :options="optionsComponent"
    @close="menuClose"
  >
    <ContextMenuItem label="隐藏选中物体" @click="hideObject" />
    <ContextMenuItem label="隔离选中物体" @click="isolatedObject" />
    <ContextMenuItem label="聚焦到选中物体" @click="focusObject" />
    <ContextMenuItem label="重置" @click="resetFilters" />
  </ContextMenu>
  <ElDialog
    v-model="dialogVisible"
    width="276px"
    style="--el-dialog-padding-primary: 0px"
  >
    <ColorPicker v-model:pureColor="pureColor" v-bind="colorpickerArgs" />
    <template #footer>
      <span class="dialog-footer">
        <ElButton
          type="primary"
          style="margin-bottom: 5px; margin-top: -15px; margin-right: 20px"
          @click="confirmColor"
        >
          关闭
        </ElButton>
      </span>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const {
  resetFilters,
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
  viewer: { instance }
} = useInjectedViewerState()

const pureColor = ref('409EFF')
const rightMenushow = ref(false)
const dialogVisible = ref(false)
const optionsComponent = ref({
  iconFontClass: 'iconfont',
  customClass: 'class-a',
  zIndex: 13,
  minWidth: 230,
  x: 500,
  y: 200
})
const colorpickerArgs = ref({
  isWidget: true,
  format: 'hex',
  shape: 'circle',
  useType: 'pure',
  disableAlpha: true
})
// 被操作的id
const ids = ref()

const confirmColor = () => {
  dialogVisible.value = false
}

const hideObject = () => {
  hiddenObjectIds.value = ids.value
}
const isolatedObject = () => {
  isolatedObjectIds.value = ids.value
}
const focusObject = () => {
  instance.zoom(ids.value)
}

// 打开弹窗
const setState = (data: {
  optionsComponentX: number
  optionsComponentY: number
  rightMenushow: boolean
  ids: string[]
}) => {
  rightMenushow.value = data.rightMenushow
  optionsComponent.value.x = data.optionsComponentX
  optionsComponent.value.y = data.optionsComponentY
  ids.value = data.ids
  console.log(data.ids)
}

// 对外变量
defineExpose({
  setState
})
</script>
