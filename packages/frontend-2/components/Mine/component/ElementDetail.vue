<template>
  <ElDrawer
    class="drawer element-drawer"
    width="480px"
    v-model="drawer.visible"
    title="构件详情"
    @opened="handleOpenedOverlay"
    @open="handleOpened"
    @close="handleClosed"
  >
    <ElScrollbar>
      <MineComponentElementDetailContent
        v-if="drawer.visibleType === '1'"
        :row="drawer.row"
        @view-element="handleViewElement"
        @view-lod="handleViewLod"
        v-bind="$attrs"
      />
      <MineComponentElementDetailContentRelated
        v-if="drawer.visibleType === '2'"
        :row="drawer.row"
        @to-content="handleToContent"
      />
      <MineComponentElementDetailContentLod
        v-if="drawer.visibleType === '3'"
        :row="drawer.row"
        @to-content="handleToContent"
      />
    </ElScrollbar>
  </ElDrawer>
</template>

<script lang="ts" setup>
import { ElDrawer } from 'element-plus'

const emits = defineEmits(['opened', 'closed', 'opened-overlay'])
const drawer: any = ref({
  visible: false,
  visibleType: '1',
  row: {}
})

const handleClose = () => {
  drawer.value = {
    ...unref(drawer),
    visible: false
  }
}

const handleOpened = () => {
  emits('opened')
}
const handleOpenedOverlay = () => {
  emits('opened-overlay')
}

const handleClosed = () => {
  emits('closed')
}

const handleOpen = (row: any) => {
  const {
    public: { apiOrigin }
  } = useRuntimeConfig()
  drawer.value = {
    ...unref(drawer),
    visible: true,
    visibleType: '1',
    row: {
      ...unref(drawer).row,
      ...row,
      previewImage: row.commitId
        ? // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          `${apiOrigin}/preview/${row.streamId}/commits/${row.commitId}`
        : ''
    }
  }
}

const handleViewElement = () => {
  drawer.value = {
    ...unref(drawer),
    visibleType: '2'
  }
}

const handleViewLod = () => {
  drawer.value = {
    ...unref(drawer),
    visibleType: '3'
  }
}

const handleToContent = () => {
  drawer.value = {
    ...unref(drawer),
    visibleType: '1'
  }
}

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.element-drawer {
  &.el-drawer {
    .el-drawer__body {
      padding: 0 0 12px 0;
    }
  }
}
</style>
<style scoped lang="scss"></style>
