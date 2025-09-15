<template>
  <CommonTableVxeTable>
    <ElAutoResizer>
      <template #default="{ width, height }">
        <VxeTable
          :ref="setTableRef"
          v-loading="bomTable.loading"
          class="!w-full !h-full vxe-scrollbar"
          keep-source
          sync-resize
          :data="currentTableData"
          :height="height || '100%'"
          :width="width"
          :edit-config="table.editConfig"
          :mouse-config="table.mouseConfig"
          :area-config="table.areaConfig"
          :keyboard-config="table.keyboardConfig"
          v-bind="$attrs"
        >
          <template v-for="item in currentTableColumn">
            <NestColumn :item="item" v-bind="$attrs" />
          </template>
          <template #empty>
            <EmptyBom />
          </template>
        </VxeTable>
      </template>
    </ElAutoResizer>
  </CommonTableVxeTable>
</template>

<script lang="ts" setup>
import EmptyBom from '../EmptyBom.vue'
import NestColumn from './components/NestColumn.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const props = defineProps({})

const dataTemplateMixStore = useDataTemplateMixStore()

const { currentTableData, currentTableColumn, bomTable } =
  storeToRefs(dataTemplateMixStore)

const table: any = ref({
  editConfig: {
    trigger: 'dblclick',
    mode: 'cell',
    showStatus: true,
    showIcon: false
    /*beforeEditMethod ({ columnIndex }) {
      if (columnIndex === 1) {
        return false
      }
      return true
    }*/
  },
  mouseConfig: {
    area: true // 是否开启区域选取
  },
  clipConfig: {
    isColumnIncrement: true
  },
  areaConfig: {
    multiple: true, // 是否启用多区域选取功能
    extendByCopy: true,
    extendByCalc: true
  },
  keyboardConfig: {
    arrowCursorLock: true, // 方向键光标锁，开启后处于非聚焦式编辑状态，将支持在编辑状态中通过方向键切换单元格。（切换为聚焦编辑状态，可以按 F2 键或者鼠标左键点击输入框，就可以用方向键左右移动输入框的光标）
    isClip: true, // 是否开启复制粘贴
    isArrow: true, // 是否开启方向键功能
    isShift: true, // 是否开启同时按住方向键以活动区域为起始，向指定方向扩展单元格区域
    isTab: true, // 是否开启 Tab 键功能
    isEnter: true, // 是否开启回车键功能
    isEdit: true, // 是否开启任意键进入编辑（功能键除外）
    isBack: true, // 是否开启回退键功能
    isDel: true, // 是否开启删除键功能
    isEsc: true, // 是否开启Esc键关闭编辑功能
    isFNR: true, // 是否开启查找与替换
    isMerge: true, // 是否开启单元格合并功能
    editMode: 'insert'
  }
})

const setTableRef = (el: any) => {
  bomTable.value.ref = el
}
</script>

<style scoped lang="scss"></style>
