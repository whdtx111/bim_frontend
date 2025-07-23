<template>
  <ClientOnly>
    <ElDrawer
      v-model="drawer.visible"
      title="表信息"
      class="drawer"
      size="320"
      destroy-on-close
      align-center
      append-to=".bom-info .container"
      @closed="handleClose"
    ></ElDrawer>
  </ClientOnly>
</template>

<script lang="ts" setup>
const drawer = ref({
  visible: false,
  loading: false,
  data: {}
})

const handleClose = () => {
  drawer.value = {
    ...unref(drawer),
    visible: false
  }
}

const handleOpen = () => {
  drawer.value = {
    ...unref(drawer),
    visible: true
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
