<template>
  <div class="subscription-configuration">
    <section>
      <PlatformMgtComponentsTitle title="订阅配置" />
    </section>
    <section class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="form" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>

          <ElFormItem label="状态">
            <ElSelect
              v-model="form.status"
              placeholder="请选择"
              clearable
              @change="handleGetTableData"
            >
              <ElOption
                v-for="{ value, label } in select.status"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>

          <ElFormItem label="创建时间">
            <ElDatePicker
              v-model="form.createTime"
              type="datetimerange"
              range-separator="~"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              @change="handleGetTableData"
            ></ElDatePicker>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElButton icon="Plus" type="primary" size="default" @click="handleCreate">
          创建配置
        </ElButton>
      </div>
    </section>
    <section class="table-content table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable
            ref="tableRef"
            v-loading="table.loading"
            :data="table.data"
            :height="height"
            show-overflow-tooltip
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn label="套餐名称" prop="name" width="180">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElText
                    size="default"
                    type="primary"
                    class="cursor-pointer"
                    @click="handleView(row)"
                  >
                    {{ row.name }}
                  </ElText>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="状态" prop="status" width="120">
              <template #default="{ row }">
                <ElTag v-if="row.status?.toString() === '1'" type="success">上线</ElTag>
                <ElTag v-else type="danger">下线</ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="项目数量" prop="projectNum" width="120">
              <template #default="{ row }">
                <span v-if="Number(row.projectNum) >= 999">♾️无限</span>
                <span v-else>{{ row.projectNum }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="人员数量" prop="projectPersonNum" width="120">
              <template #default="{ row }">
                <span v-if="Number(row.userNum) >= 999">♾️无限</span>
                <span v-else>{{ row.userNum }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="存储空间" prop="storage" width="120">
              <template #default="{ row }">
                <span v-if="Number(row.storage) >= 999">♾️无限</span>
                <span v-else>{{ row.storage + row.storageUnit }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="使用期限" prop="duration" width="120">
              <template #default="{ row }">
                <span>{{ handleMonthFormat(row.duration) }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="价格(元)" prop="price" width="120"></ElTableColumn>
            <ElTableColumn label="折扣" prop="discount" width="120">
              <template #default="{ row }">
                <span>{{ row.discount ? `${row.discount}%` : '-' }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="创建时间"
              prop="createTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn
              label="上线时间"
              prop="onlineTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn
              label="下线时间"
              prop="offlineTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="150" fixed="right">
              <template #default="{ row, $index }">
                <ElButton
                  type="primary"
                  link
                  :disabled="row.status?.toString() === '1'"
                  @click="handleEdit(row)"
                >
                  编辑
                </ElButton>
                <ElButton
                  v-if="row.status?.toString() === '0'"
                  type="primary"
                  link
                  @click="handleOnline(row)"
                >
                  上线
                </ElButton>
                <ElPopconfirm
                  v-else
                  placement="left"
                  width="220"
                  title="确定下线此订阅配置吗？下线后前台用户不可见"
                  @confirm="handleOffline(row)"
                >
                  <template #reference>
                    <ElButton type="danger" link>下线</ElButton>
                  </template>
                </ElPopconfirm>

                <ElPopconfirm
                  placement="left"
                  width="220"
                  title="确定删除此订阅配置吗？删除后不可恢复"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <ElButton
                      type="danger"
                      link
                      :disabled="row.status?.toString() === '1'"
                    >
                      删除
                    </ElButton>
                  </template>
                </ElPopconfirm>
              </template>
            </ElTableColumn>
          </ElTable>
        </template>
      </ElAutoResizer>
    </section>
    <section class="table-footer">
      <PlatformMgtComponentsPagination
        ref="paginationRef"
        :total="table.total"
        :table-data="table.data"
        @size-change="handleGetTableData"
        @current-change="handleGetTableData"
      />
    </section>
    <PlatformMgtSubscriptionConfigurationComponentsModify
      ref="modifyRef"
      @success="handleSuccess"
    />
    <PlatformMgtSubscriptionConfigurationComponentsView ref="viewRef" />
  </div>
</template>

<script lang="ts" setup>
import { isNumber } from 'lodash-es'

import {
  ElButton,
  ElDivider,
  ElEmpty,
  ElFormItem,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const modifyRef = ref()
const viewRef = ref()
const paginationRef = ref()
const form = ref({
  status: '',
  createTime: []
})
const select = ref({
  status: [
    { label: '上线', value: 1 },
    { label: '下线', value: 0 }
  ]
})
const table = ref({
  data: [],
  total: 0,
  loading: false
})

const handleMonthFormat = (months: number) => {
  if (months < 0) return '无效输入'
  if (months >= 999) return '♾️无限'
  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  const result = []
  if (years > 0) result.push(`${years}年`)
  if (remainingMonths > 0) result.push(`${remainingMonths}个月`)

  return result.join('') || '0个月'
}

const handleCreate = () => {
  modifyRef.value.handleOpen()
}
const handleEdit = (row: any) => {
  modifyRef.value.handleOpen(row)
}
const handleView = (row: any) => {
  viewRef.value.handleOpen({
    ...row,
    projectNum: Number(row.projectNum) >= 999 ? '♾️无限' : row.projectNum,
    userNum: Number(row.userNum) >= 999 ? '♾️无限' : row.userNum,
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
    storage: Number(row.storage) >= 999 ? '♾️无限' : row.storage + row.storageUnit,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    duration: handleMonthFormat(row.duration),
    discount: row.discount ? row.discount + '%' : '-'
  })
}
const handleOnline = async (row: any) => {
  const params = {
    id: row.id
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/subscription/online.do',
    params
  )) as any
  if (success) {
    ElMessage.success('上线成功')
    handleSuccess()
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}
const handleOffline = async (row: any) => {
  const params = {
    id: row.id
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/subscription/offline.do',
    params
  )) as any
  if (success) {
    ElMessage.success('下线成功')
    handleSuccess()
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}
const handleDelete = async (row: any) => {
  const params = {
    id: row.id
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/subscription/deleteSubscriptionConfig.do',
    params
  )) as any
  if (success) {
    ElMessage.success('删除成功')
    handleSuccess()
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}

const handleSuccess = () => {
  handleGetTableData()
}
const handleGetTableData = async () => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    const { status, createTime } = unref(form)
    const [startTime = '', endTime = ''] = createTime ?? []
    const {
      pagination: { currentPage, pageSize }
    } = paginationRef.value
    const params = {
      status,
      startTime,
      endTime,
      currentPage,
      pageSize
    }
    const { success, data } = (await fetchService.get(
      '/sp/subscription/selectSubscriptionConfigList.do',
      params
    )) as any
    if (success) {
      const { page, total } = data
      table.value = {
        ...unref(table),
        data: page ?? [],
        total
      }
    }
  } finally {
    table.value = {
      ...unref(table),
      loading: false
    }
  }
}

onMounted(() => {
  handleGetTableData()
})
</script>

<style scoped lang="scss">
.subscription-configuration {
  height: 100%;
  padding: 16px;
  position: relative;
  .table-header {
    display: flex;
    justify-content: space-between;
    height: 32px;
    margin-bottom: 12px;

    .el-divider--vertical {
      margin: 0 12px;
    }
    .filter-area {
      .form-inline {
        .el-button {
          padding: 0;
        }

        .el-select {
          --el-select-width: 120px;
        }

        .el-form-item {
          margin: 0 12px 0 0;
        }
      }
    }

    .operation-area {
      display: flex;
      align-items: center;
      .el-divider--vertical {
        height: 32px;
      }
    }
  }
  .table-content {
    height: calc(100% - 92px - 50px);
    box-shadow: 0px 0px 12px 0px #0000001f;
    // overflow-y: auto;
    .el-button {
      &.is-disabled {
        color: rgba(208, 213, 221, 1);
      }
    }
  }

  .table-footer {
    position: absolute;
    height: 50px;
    width: calc(100% - 32px);
  }
}
</style>
