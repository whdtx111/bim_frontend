<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="选择套餐"
      class="dialog subscription-exchange"
      width="1200"
      destroy-on-close
      align-center
      :close-on-click-modal="false"
      draggable
      append-to-body
      @closed="handleClose"
    ></ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import { cloneDeep } from 'lodash-es'

const dialog = ref({
  visible: false,
  loading: false
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
