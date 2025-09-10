<template>
  <ElDialog
    v-model="dialog.visible"
    width="360"
    title="数据模版属性信息"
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
        v-model="dialog.templateId"
        class="no-border-select"
        :show-arrow="false"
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
    <section v-if="!isEmpty(property.list)" class="property-info">
      <ElScrollbar>
        <ElCollapse v-model="property.active" class="max-h-[500px]">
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
  </ElDialog>
</template>

<script lang="ts" setup>
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { watch } from 'vue'
import { head, isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const {
  ui: {
    filters: { selectedObjects }
  }
} = useInjectedViewerState()

const dialog = ref({
  visible: false,
  loading: false,
  templateId: '1'
})

const select = ref({
  templateList: [
    { name: '生产制造BOM', id: '1' },
    { name: '生产制造BOM13456798qwerty', id: '2' }
  ]
})

const property = ref({
  active: '',
  list: [],
  listMap: {}
})

const selectedLabel = computed(() => {
  const { templateId } = unref(dialog)
  const { templateList } = unref(select)
  return templateList.find((item) => item.id === templateId)?.name
})

const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  handleGetPropertyList()
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

watch(selectedObjects, (data) => {
  if (!isEmpty(data)) {
    //handleOpen()
  }
})

const handleGetPropertyList = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id: streamId, modelId: branchId } = useRoute().params
    const params = {
      id: 'e0dea910f10d1636d855b7be5e039a8d',
      streamId,
      branchId
    }
    const url = `/bff/psql/parameterById`
    const { success, msg, data } = (await fetchService.get(url, params)) as any
    if (success) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const list = Object.keys(data ?? {})
      property.value = {
        active: head(list),
        list,
        listMap: list.reduce((acc, cur) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          acc[cur] = Object.entries(data[cur]).map((item: any) => {
            const [label, value] = item
            return {
              label,
              value
            }
          })
          return acc
        }, {})
      }
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}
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
        padding-left: 8px;
      }
      .table {
        border-collapse: collapse;
        td {
          border: 1px solid #d0d5dd;
          padding: 1px 4px;
          font-weight: 400;
          color: #344054;
          font-size: 12px;
          &.title {
            font-weight: 700;
            color: #344054;
          }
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
}
</style>
