<template>
  <CommonTableVxeTable>
    <div ref="alertRef">
      <ElAlert
        v-if="isShowAlert"
        title="该模板标红的属性，不存在于模型属性和用户字典属性中，请校对模型属性或在用户属性中添加。否则模板数据表将无法发布与同步至模型！"
        type="error"
      />
    </div>
    <ElAutoResizer :style="resizeStyle">
      <template #default="{ width, height }">
        <VxeTable
          :ref="setTableRef"
          v-loading="bomTable.loading"
          class="!w-full !h-full vxe-scrollbar"
          keep-source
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
            <VxeColgroup
              v-if="item.children"
              :key="item.title"
              :title="item.title"
              header-align="center"
              :header-class-name="table.headerClassName(item)"
            >
              <VxeColumn
                v-for="group in item.children"
                :key="group.field"
                :title="group.title"
                :field="group.field"
                :edit-render="{ autoFocus: true }"
                :header-class-name="table.headerClassName(group)"
              >
                <template #edit="{ row }">
                  <ElInput
                    v-model="row[group.field]"
                    clearable
                    :placeholder="`请输入${group.title}`"
                  />
                </template>
              </VxeColumn>
            </VxeColgroup>
            <VxeColumn
              v-else
              :key="item.field"
              :title="item.title"
              :field="item.field"
              :edit-render="item.field === rowGroupNode ? null : { autoFocus: true }"
              :row-group-node="item.field === rowGroupNode"
              :header-class-name="table.headerClassName(item)"
              :min-width="item.field === rowGroupNode ? 160 : columnConfig.minWidth"
            >
              <template #edit="{ row }">
                <ElInput
                  v-model="row[item.field]"
                  clearable
                  :placeholder="`请输入${item.title}`"
                />
              </template>
              <template
                v-if="item.field === rowGroupNode"
                #group-content="{ groupContent, childCount }"
              >
                <span class="cell-value">
                  <span class="type-icon">
                    <svg class="icon svg-icon" aria-hidden="true">
                      <use :xlink:href="`#${handleMapIcon(groupContent)}`"></use>
                    </svg>
                  </span>
                  <span>{{ groupContent }}</span>
                  <span>{{ `(${childCount})` }}</span>
                </span>
              </template>
              <template #default="{ row, column }">
                <span class="cell-value">
                  <span v-if="[column.title].includes('构件类型')" class="type-icon">
                    <svg class="icon svg-icon" aria-hidden="true">
                      <use :xlink:href="`#${handleMapIcon(row[column.field])}`"></use>
                    </svg>
                  </span>
                  <span>{{ row[column.field] }}</span>
                </span>
              </template>
            </VxeColumn>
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
import VxeUIAll, { VxeUI } from 'vxe-pc-ui'
import EmptyBom from '../EmptyBom.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { useElementSize } from '@vueuse/core'

const { columnConfig } = VxeUI.getConfig().table

const props = defineProps({
  rowGroupNode: {
    type: String
  }
})

const dataTemplateMixStore = useDataTemplateMixStore()

const { currentTableData, currentTableColumn, bomTable } =
  storeToRefs(dataTemplateMixStore)

const alertRef = ref()

const { height } = useElementSize(alertRef)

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
  },
  headerClassName(columnItem: any) {
    if (columnItem.children) {
      if (columnItem.children.some((item: any) => !item.isExistInProperty)) {
        return 'not-exist-prop'
      }
    } else {
      if (!columnItem.isExistInProperty) {
        return 'not-exist-prop'
      }
    }
    return ''
  }
})

const isShowAlert = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return currentTableColumn.value.some((item: any) => !item.isExistInProperty)
})

const resizeStyle = computed(() => {
  return {
    height: `calc(100% - ${height.value}px)`,
    overflow: 'hidden'
  }
})

const setTableRef = (el: any) => {
  bomTable.value.ref = el
}

const handleMapIcon = (value: any) => {
  const iconMap: any = {
    stair: 'icon-louti',
    slab: 'icon-ban',
    column: 'icon-zhu',
    wall: 'icon-qiang',
    beam: 'icon-liang'
  }
  let icon = ''
  const matchIcon: any = []
  for (const iconKey in iconMap) {
    if (value?.trim().toLowerCase().includes(iconKey)) {
      matchIcon.push(iconMap[iconKey])
    }
  }
  if (matchIcon.length === 1) {
    icon = matchIcon[0]
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return icon
}
</script>

<style scoped lang="scss">
:deep .vxe-table {
  &--header {
    .vxe-header--column {
      &.not-exist-prop {
        background-color: #f53f3f1a;
        .vxe-cell {
          background-color: transparent !important;
          .vxe-cell--title {
            color: #f53f3f;
          }
        }
      }
    }
  }
}
.cell-value {
  display: flex;
  align-items: center;
  gap: 4px;
  .type-icon {
    font-size: 24px;
  }
}
</style>
