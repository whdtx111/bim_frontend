<template>
  <div class="righttop">
    <ElTag v-if="message != ''" effect="dark" size="large" type="success" class="tag">
      {{ message }}
    </ElTag>
    <ElButton type="success" :disabled="disableButtons" @click="confirmOk()">
      确定
    </ElButton>
    <ElButton type="info" :disabled="disableButtons" @click="onCancel()">取消</ElButton>
  </div>
</template>

<script lang="ts" setup>
import { ref, onUnmounted, onMounted, inject } from 'vue'
import { emitter } from '#vjmap/utils/ui'
import { Map } from 'vjmap'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
const {
  ui: { vjData }
} = useInjectedViewerState()
const map = vjData.value.map

const message = ref('')
const disableButtons = ref(false)

const confirmOk = () => {
  goBack('ok')
}

const onCancel = () => {
  goBack('cancel')
}

const goBack = (sel: string) => {
  emitter.emit('ismapDoAction', { do: false, sel })
}

const changActionUiStatus = (status: any) => {
  if (status.message !== undefined) {
    message.value = status.message
  }
  if (status.disableButtons !== undefined) {
    disableButtons.value = status.disableButtons
  }
}
emitter.on('changActionUiStatus', changActionUiStatus)
onUnmounted(() => emitter.off('changActionUiStatus', changActionUiStatus))

onMounted(() => map.setIsInteracting(true)) // 设置正在交互
onUnmounted(() => map.setIsInteracting(false)) // 取消设置交互
</script>

<style scoped lang="scss">
.righttop {
  position: absolute;
  right: 2px;
  margin: 10px;
}

.tag {
  margin-right: 10px;
}
</style>
