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
  row: {
    tags: [
      { type: 'primary', label: '混凝土预制' },
      { type: 'success', label: '节段梁' },
      { type: 'info', label: '123' },
      { type: 'warning', label: '456' }
    ],
    propertySetting: '',
    categoryCode: [
      { id: '1', name: 'system' },
      { id: '2', name: 'b30-roofing' }
    ],
    filterValue: '',
    /*查看构件*/
    filterTags: '',
    elementCardList: [
      {
        id: 1,
        previewImage: '',
        title: '水泥搅拌桩-500mm桩-混凝...',
        tags: [
          { type: 'primary', label: '混凝土预制' },
          { type: 'success', label: '节段梁' },
          { type: 'info', label: '123' },
          { type: 'warning', label: '456' }
        ]
      }
    ],
    /* Lod */
    codeSystem: 'Ss_20_05_65_41   现浇混凝土钻孔桩',
    owner: '刘维佳',
    description: '/',
    lod: '300',
    loi: '300'
  }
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
  drawer.value = {
    ...unref(drawer),
    visible: true,
    visibleType: '1',
    row: {
      ...unref(drawer).row,
      ...row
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
