<template>
  <ElDialog
    v-model="dialog.visible"
    width="320"
    title=""
    draggable
    class="dialog data-template-property-info"
    append-to-body
    :close-on-click-modal="false"
    :modal="false"
    modal-penetrable
    @close="handleClose"
  >
    <template #title>
      <ElSelect
        v-if="dialog.templateId"
        v-model="dialog.templateId"
        class="no-border-select"
        :show-arrow="false"
        @change="handleTemplateChange"
      >
        <!-- 使用prefix插槽创建隐藏的宽度测量元素 -->
        <template #prefix>
          {{ selectedLabel }}
        </template>
        <ElOption
          v-for="{ id, name } in select.templateList"
          :key="id"
          :value="id"
          :label="name"
        ></ElOption>
      </ElSelect>
    </template>
    <section v-loading="dialog.loading">
      <template v-if="isCustomType">
        <section
          v-if="!isEmpty(property.list) && !isEmpty(property.listMap)"
          class="property-info"
        >
          <ElScrollbar>
            <ElCollapse v-model="property.active" class="max-h-[400px]">
              <ElCollapseItem
                v-for="groupName in property.list"
                :key="groupName"
                :title="groupName"
                :name="groupName"
              >
                <div class="table">
                  <table class="w-full">
                    <tbody>
                      <tr
                        v-for="{ label, value } in property.listMap[groupName]"
                        :key="label"
                      >
                        <td class="truncate title" :title="label">{{ label }}</td>
                        <td :title="value" class="truncate">{{ value }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </ElCollapseItem>
            </ElCollapse>
          </ElScrollbar>
        </section>
        <ElEmpty v-else description="还没有数据">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" class="!w-[120px]" />
          </template>
        </ElEmpty>
      </template>
      <!--bom类型-->
      <template v-else>
        <template v-if="!isEmpty(property.listMap)">
          <section class="property-info">
            <ElScrollbar>
              <div class="table max-h-[400px]">
                <table class="w-full">
                  <tbody>
                    <tr v-for="key in Object.keys(property.listMap)" :key="key">
                      <td class="truncate title" :title="key">{{ key }}</td>
                      <td :title="property.listMap[key]" class="truncate">
                        {{ property.listMap[key] }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ElScrollbar>
          </section>
        </template>
        <ElEmpty v-else description="还没有数据">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" class="!w-[120px]" />
          </template>
        </ElEmpty>
      </template>
    </section>
  </ElDialog>
</template>

<script lang="ts" setup>
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { head, isEmpty, omit, omitBy, isObject } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const fetchService = new FetchService()

const {
  ui: {
    filters: { selectedObjects }
  }
} = useInjectedViewerState()

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const dialog = ref({
  visible: false,
  loading: false,
  templateId: '',
  partElementId: ''
})

const select = ref({
  templateList: []
})

const property = ref({
  active: [],
  list: [],
  listMap: {}
})

const selectedItem = computed(() => {
  const { templateId } = unref(dialog)
  const { templateList } = unref(select)
  return templateList.find((item) => item.id === templateId)
})

const selectedLabel = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return selectedItem.value?.name
})

const isCustomType = computed(() => {
  return selectedItem.value?.type.toString() === '4'
})

const handleOpen = async ({ parentId: partElementId }: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    loading: true,
    partElementId
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await handleGetTemplateTree(partElementId)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await handleGetPropertyList(partElementId)
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

const handleTemplateChange = () => {
  handleGetPropertyList(dialog.value.partElementId)
}

const handleGetTemplateTreeByElementId = async (elementId: string) => {
  const { id: streamId, modelId: branchId } = useRoute().params
  const params = {
    streamId,
    branchId,
    elementId
  }
  const url = '/sp/revitLOD/getTemplateIdsByElementId.do'
  const { success, data } = (await fetchService.get(url, params)) as any
  if (success) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data ?? []
  }
}

const handleGetTemplateTree = async (elementId: string) => {
  const dataList = await handleGetTemplateTreeByElementId(elementId)
  const templateList = dataList.filter((item: any) => item.pid?.toString() !== '0')
  dialog.value = {
    ...unref(dialog),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    templateId: head(templateList)?.id
  }
  select.value = {
    ...unref(select),
    templateList
  }
}

const handleGetMultiSheets = async () => {
  const { type, id } = selectedItem.value
  const { id: streamId, modelId: branchId } = useRoute().params
  if (isCustomType.value) {
    //自定义模板
    const params = {
      id,
      type,
      streamId,
      branchId
    }
    const url = '/sp/newTemplate/parseTemplateFileToJson.do'
    const { data } = (await fetchService.get(url, params)) as any
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return (data.sheets ?? []).map((item: any) => item.name)
  }
  return []
}

const handleGetCurrentTemplateProperties = async () => {
  try {
    const { id: streamId, modelId: branchId } = useRoute().params
    const { type, id: templateId, pluginBoomsId } = selectedItem.value
    const params = {
      templateId,
      streamId,
      branchId,
      pluginBoomsId,
      type
    }
    const url = isCustomType.value
      ? '/sp/templateData/getData'
      : '/bff/psql/exportTemplateExcel'
    const { data } = (await fetchService.get(url, params)) as any
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data?.data ?? []
  } catch (e) {
    return []
  }
}

const handleGetPropertyList = async (elementId: string) => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const sheetNames = await handleGetMultiSheets()
    const propertiesList = await handleGetCurrentTemplateProperties()
    const currentPartPropsList = propertiesList.filter(
      (item: any) => item.elementId === elementId
    )
    const list = isEmpty(sheetNames)
      ? []
      : currentPartPropsList.map((item: any) => item.sheetName)
    const { active } = unref(property)

    property.value = {
      ...unref(property),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      active: isEmpty(active) ? sheetNames : active,
      list,
      listMap: isEmpty(sheetNames)
        ? // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          omit(omitBy(head(currentPartPropsList), isObject), [
            'elementId',
            'objId',
            'row_number',
            'component_model'
          ])
        : sheetNames.reduce((acc, cur) => {
            //身份信息页签保留构件编码，其他sheet去掉
            const omitFields = [
              'partId',
              'elementId',
              'objectId',
              'rowIndex',
              'sheetName'
            ]
            if (cur !== '身份信息') {
              omitFields.push('构件编码')
            }
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
            const currentPartDataObj = omit(
              currentPartPropsList.find((item: any) => item.sheetName === cur),
              omitFields
            )

            acc[cur] = Object.keys(currentPartDataObj).map((key: any) => {
              return {
                label: key,
                value: currentPartDataObj[key]
              }
            })
            // eslint-disable-next-line @typescript-eslint/no-unsafe-return
            return acc
          }, {})
    }
    console.log('property.value', property.value)
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

defineExpose({
  handleOpen
})
</script>

<style lang="scss" scoped>
.property-info {
  :deep .el-collapse {
    border-bottom: none;
    &-item {
      margin-bottom: 6px;
      &__wrap {
        border-bottom: none;
        .el-collapse-item__content {
          padding: 6px;
        }
      }
      &__header {
        background-color: #f2f4f7;
        height: 32px;
        min-height: 32px;
        line-height: 32px;
        padding-left: 8px;
      }
    }
  }
  .table {
    border-collapse: collapse;
    table {
      table-layout: fixed;
      td {
        border: 1px solid #d0d5dd;
        padding: 1px 4px;
        font-weight: 400;
        color: #344054;
        font-size: 12px;
        &.title {
          font-weight: 700;
          color: #344054;
          width: 50%;
        }
      }
    }
  }
}
.no-border-select {
  width: auto;
  min-width: 80px; /* 防止过小 */
  :deep .el-select__wrapper,
  :deep .el-select__wrapper.is-hovering {
    box-shadow: none !important;
    padding: 0;
    background-color: transparent !important;
  }
  :deep .el-select__selected-item.el-select__placeholder {
    font-size: 14px;
    font-weight: 500;
  }
  :deep .el-select__prefix {
    position: relative;
    box-sizing: border-box;
    border: 1px solid transparent;
    padding: 0 8px;
    visibility: hidden;
    white-space: nowrap;
    width: 100%;
  }
  :deep .el-select__selection {
    position: absolute;
    width: 100%;
  }
}
:deep .el-empty {
  &__image {
    display: flex;
    justify-content: center;
  }
  &__description {
    margin-top: 0;
  }
}
</style>
<style lang="scss">
.data-template-property-info {
  margin-right: 240px;
  .el-dialog__header {
    min-height: 42px;
  }
}
</style>
