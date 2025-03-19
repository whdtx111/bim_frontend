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
            :data="table.data"
            ref="tableRef"
            :height="height"
            v-loading="table.loading"
            show-overflow-tooltip
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn label="用户名称" prop="name">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.avatar" size="small"></ElAvatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="订阅套餐"
              prop="projectName"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="状态" prop="status" width="120">
              <template #default="{ row }">
                <ElTag type="success" v-if="row.status?.toString() === '1'">
                  使用中
                </ElTag>
                <ElTag type="danger" v-else>已过期</ElTag>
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
                <span v-if="Number(row.projectPersonNum) >= 999">♾️无限</span>
                <span v-else>{{ row.projectPersonNum }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="存储空间" prop="storeSpaceNum" width="180">
              <template #default="{ row }">
                <span>
                  <ElProgress :percentage="row.storeSpaceNum"></ElProgress>
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="使用期限" prop="serviceLife" width="180">
              <template #default="{ row }">
                <span>
                  <ElProgress :percentage="row.serviceLife"></ElProgress>
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="订阅时间"
              prop="createTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn
              label="到期时间"
              prop="onlineTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="150" fixed="right">
              <template #default="{ row, $index }">
                <ElButton type="primary" link @click="handleRenewal(row)">
                  续期
                </ElButton>
                <ElButton type="primary" link @click="handleOffline(row)">
                  扩容
                </ElButton>
                <ElPopconfirm
                  placement="left"
                  width="220"
                  title="确定要停用此订阅配置吗？停用后前台用户不可见"
                  @confirm="handleOffline(row)"
                >
                  <template #reference>
                    <ElButton type="danger" link>停用</ElButton>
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
        :total="table.total"
        :table-data="table.data"
        ref="paginationRef"
        @size-change="handleGetTableData"
        @current-change="handleGetTableData"
      />
    </section>
    <PlatformMgtSubscriptionMgtComponentsCreate ref="createRef" />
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

const createRef = ref()
const form = ref({
  status: '',
  createTime: []
})
const select = ref({
  status: [
    { label: '使用中', value: '1' },
    { label: '已过期', value: '0' }
  ]
})
const table = ref({
  data: [
    {
      projectName: '试用版',
      status: '1',
      projectNum: 999,
      projectPersonNum: 2,
      storeSpaceNum: 20,
      storeSpaceUnit: 'G',
      serviceLife: 33,
      price: 0,
      discount: 20,
      createTime: '2025.01.01  12:24',
      onlineTime: '2025.01.01  16:30',
      offlineTime: null
    },
    {
      projectName: '个人版',
      status: '0',
      projectNum: 2,
      projectPersonNum: 999,
      storeSpaceNum: 20,
      storeSpaceUnit: 'T',
      serviceLife: 40,
      price: 0,
      discount: null,
      createTime: '2025.01.01  12:24',
      onlineTime: '2025.01.01  16:30',
      offlineTime: null
    }
  ],
  total: 0,
  loading: false
})

const handleMonthFormat = (months: number) => {
  if (months < 0) return '无效输入'

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  let result = []
  if (years > 0) result.push(`${years}年`)
  if (remainingMonths > 0) result.push(`${remainingMonths}个月`)

  return result.join('') || '0个月'
}

const handleCreate = () => {
  createRef.value.handleOpen()
}
const handleRenewal = (row) => {
  modifyRef.value.handleOpen(row)
}
const handleOffline = (row) => {}
const handleDelete = (row) => {}
const handleGetTableData = async () => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    const params = {
      str: ''
    }
    const { success, data } = (await fetchService.get(
      '/sp/user/userByPhoneNameEmail',
      params
    )) as any
    if (success) {
      table.value = {
        ...unref(table),
        data: data ?? [],
        total: data?.length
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
  //handleGetTableData()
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
