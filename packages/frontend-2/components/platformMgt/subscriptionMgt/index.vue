<template>
  <div class="subscription-mgt">
    <section>
      <PlatformMgtComponentsTitle title="订阅管理" />
    </section>
    <section class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="form" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>

          <ElFormItem label="状态">
            <ElSelect v-model="form.status" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.status"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>

          <ElFormItem label="订阅时间">
            <ElDatePicker
              v-model="form.createTime"
              type="datetimerange"
              range-separator="~"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            ></ElDatePicker>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElButton icon="Plus" type="primary" size="default" @click="handleCreate">
          补充用户订阅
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
            <ElTableColumn label="用户名称" prop="name" width="140">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.userAvatar" size="small"></ElAvatar>
                  <span>{{ row.userName }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="订阅套餐"
              prop="configName"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="状态" prop="status" width="130">
              <template #default="{ row }">
                <ElTag v-if="row.status?.toString() === '0'" type="success">
                  使用中
                </ElTag>
                <ElTag v-else-if="row.status?.toString() === '1'" type="warning">
                  已过期
                </ElTag>
                <ElTag v-else-if="row.status?.toString() === '2'" type="warning">
                  停用
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="项目数量" prop="usedProjectNum" width="120">
              <template #default="{ row }">
                <span v-if="Number(row.usedProjectNum) >= 999">♾️无限</span>
                <span v-else>
                  {{ `${row.usedProjectNum} / ${row.configProjectNum}` }}
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="人员数量" prop="usedUserNum" width="120">
              <template #default="{ row }">
                <span v-if="Number(row.usedUserNum) >= 999">♾️无限</span>
                <span v-else>{{ `${row.usedUserNum} / ${row.configUserNum}` }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="存储空间" prop="usedStorage" width="180">
              <template #default="{ row }">
                <span>
                  <ElProgress
                    :percentage="row.usedStorage"
                    :format="() => handleStorageFormatter(row)"
                  ></ElProgress>
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="使用期限" prop="usedDuration" width="180">
              <template #default="{ row }">
                <span>
                  <ElProgress
                    :percentage="row.usedDuration"
                    :format="() => handleDurationFormatter(row)"
                  ></ElProgress>
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="订阅时间"
              prop="orderTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="到期时间" prop="deadTime" width="180"></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="150" fixed="right">
              <template #default="{ row, $index }">
                <ElButton type="primary" link @click="handleRenewal(row)">
                  续期
                </ElButton>
                <ElButton type="primary" link @click="handleExpansion(row)">
                  扩容
                </ElButton>
                <ElPopconfirm
                  v-if="row.status.toString() !== '2'"
                  placement="left"
                  width="220"
                  title="确定要停用此订阅配置吗？停用后前台用户不可见"
                  @confirm="handleStop(row)"
                >
                  <template #reference>
                    <ElButton type="danger" link>停用</ElButton>
                  </template>
                </ElPopconfirm>
                <ElButton v-else type="primary" link @click="handleEnable(row)">
                  启用
                </ElButton>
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
    <PlatformMgtSubscriptionMgtComponentsCreate
      ref="createRef"
      @success="handleSuccess"
    />
    <PlatformMgtSubscriptionMgtComponentsRenewal ref="renewalRef" />
    <PlatformMgtSubscriptionMgtComponentsExpansion ref="expansionRef" />
  </div>
</template>

<script lang="ts" setup>
import { ElProgress } from 'element-plus'
import { isNumber } from 'lodash-es'

import {
  ElButton,
  ElDivider,
  ElEmpty,
  ElFormItem,
  ElIcon,
  ElInput,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const paginationRef = ref()
const createRef = ref()
const renewalRef = ref()
const expansionRef = ref()
const form = ref({
  status: '',
  createTime: []
})
const select = ref({
  status: [
    { label: '使用中', value: 0 },
    { label: '已过期', value: 1 },
    { label: '停用', value: 2 }
  ]
})
const table = ref({
  data: [],
  total: 0,
  loading: false
})

const handleStorageFormatter = (row: any) => {
  return `${row.configStorage + row.configStorageUnit}`
}

const handleDurationFormatter = (row: any) => {
  return handleMonthFormat(row.configDuration)
}
const handleMonthFormat = (months: number) => {
  if (months < 0) return '无效输入'

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  const result = []
  if (years > 0) result.push(`${years}年`)
  if (remainingMonths > 0) result.push(`${remainingMonths}个月`)

  return result.join('') || '0个月'
}

const handleCreate = () => {
  createRef.value.handleOpen()
}
const handleRenewal = (row: any) => {
  renewalRef.value.handleOpen(row)
}
const handleExpansion = (row: any) => {
  expansionRef.value.handleOpen(row)
}

const handleEnable = async (row: any) => {
  const params = {
    id: row.id,
    status: 0
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/subscription/updateSubscriptionOrderStatus.do',
    params
  )) as any
  if (success) {
    ElMessage.success('启用成功')
    handleSuccess()
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}

const handleStop = async (row: any) => {
  const params = {
    id: row.id,
    status: 2
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/subscription/updateSubscriptionOrderStatus.do',
    params
  )) as any
  if (success) {
    ElMessage.success('停用成功')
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
      '/sp/subscription/selectSubscriptionOrderList.do',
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
.subscription-mgt {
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
