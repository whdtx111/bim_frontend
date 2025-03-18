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
            <ElSelect v-model="form.status" placeholder="请选择" clearable>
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
            :data="table.data"
            ref="tableRef"
            :height="height"
            v-loading="table.loading"
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn label="套餐名称" prop="name">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.avatar" size="small"></ElAvatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="状态" prop="status" width="120">
              <template #default="{ row }">
                <ElTag type="success" v-if="row.isSubscribe">是</ElTag>
                <ElTag type="danger" v-else>否</ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="项目数量" prop="phone" width="120"></ElTableColumn>
            <ElTableColumn label="人员数量" prop="email" width="120"></ElTableColumn>
            <ElTableColumn label="存储空间" prop="email" width="120"></ElTableColumn>
            <ElTableColumn label="使用期限" prop="email" width="120"></ElTableColumn>
            <ElTableColumn label="价格" prop="email" width="120"></ElTableColumn>
            <ElTableColumn label="折扣" prop="email" width="120"></ElTableColumn>
            <ElTableColumn
              label="创建时间"
              prop="createTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="200">
              <template #default="scope">
                <ElButton type="primary" link @click="handleEdit(row)">编辑</ElButton>
                <ElButton type="primary" link @click="handleOffline(row)">
                  下线
                </ElButton>
                <ElButton type="danger" link @click="handleDelete(row)">删除</ElButton>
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
    <PlatformMgtSubscriptionConfigurationComponentsModify ref="modifyRef" />
  </div>
</template>

<script lang="ts" setup>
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

const modifyRef = ref()
const form = ref({
  status: '',
  createTime: []
})
const select = ref({
  status: [
    { label: '上线', value: '1' },
    { label: '下线', value: '0' }
  ]
})
const table = ref({
  data: [],
  total: 0,
  loading: false
})

const handleCreate = () => {
  modifyRef.value.handleOpen()
}
const handleEdit = (row) => {}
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
  }

  .table-footer {
    position: absolute;
    height: 50px;
    width: calc(100% - 32px);
  }
}
</style>
