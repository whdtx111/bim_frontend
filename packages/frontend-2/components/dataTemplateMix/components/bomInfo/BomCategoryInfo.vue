<template>
  <ClientOnly>
    <ElDrawer
      v-model="drawer.visible"
      title="表信息"
      class="drawer"
      size="320"
      destroy-on-close
      align-center
      append-to=".bom-info .bom-info-container"
      body-class="drawer-body"
      :with-header="false"
      @closed="handleClose"
    >
      <ElScrollbar>
        <section class="table-info">
          <div class="table-info-title">表信息</div>
          <div class="table-info-list">
            <div class="table-info-list-item">
              <span>项目信息:</span>
              <span class="pl-2">{{ project.project.name }}</span>
            </div>
            <div class="table-info-list-item">
              <span>BOM表名称</span>
              <span class="pl-2"></span>
            </div>
          </div>
        </section>
        <section class="property-info">
          <div class="property-info-title">属性信息</div>
          <ElCollapse v-model="property.active">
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
                      <td>{{ value }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ElCollapseItem>
          </ElCollapse>
        </section>
      </ElScrollbar>
    </ElDrawer>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { head } from 'lodash-es'

const fetchService = new FetchService()

const props = defineProps({
  project: {
    type: Object
  }
})

const drawer = ref({
  visible: false,
  loading: false
})

const property = ref({
  active: '',
  list: [],
  listMap: {}
})
const handleClose = () => {
  drawer.value = {
    ...unref(drawer),
    visible: false
  }
}

const handleOpen = (row) => {
  drawer.value = {
    ...unref(drawer),
    visible: true
  }
  handleGetPropertyList(row)
}

const handleGetPropertyList = async (row: any) => {
  try {
    drawer.value = {
      ...unref(drawer),
      loading: true
    }
    const { id: streamId, modelId: branchId } = useRoute().params
    const params = {
      id: row.objectId,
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
    drawer.value = {
      ...unref(drawer),
      loading: false
    }
  }
}

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.drawer {
  &-body {
    padding: 0;
    .table-info {
      border-bottom: 1px solid #d0d5dd;
      &-title {
        padding: 12px;
        font-weight: 600;
        font-size: 16px;
        color: #101828;
      }
      &-list {
        padding: 0 12px 12px 12px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 8px;
        &-item {
          color: #667085;
          font-size: 12px;
        }
      }
    }
    .property-info {
      &-title {
        padding: 12px;
        font-weight: 600;
        font-size: 16px;
        color: #101828;
      }
      .el-collapse {
        padding: 0 12px;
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
  }
}
</style>
