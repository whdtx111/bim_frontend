<template>
  <div class="user-mgt">
    <section>
      <PlatformMgtComponentsTitle title="用户管理" />
    </section>
    <section class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="form" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>

          <ElFormItem label="是否订阅">
            <ElSelect v-model="form.isSubscribe" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.isSubscribe"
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
        <ElInput
          placeholder="搜索名称"
          v-model="form.name"
          class="w-[200px]"
          size="default"
          clearable
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton icon="Plus" type="primary" size="default" @click="handleCreate">
          创建用户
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
            <ElTableColumn label="用户名称" prop="name">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.avatar" size="small"></ElAvatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="是否订阅" prop="isSubscribe" width="120">
              <template #default="{ row }">
                <ElTag type="success" v-if="row.isSubscribe">是</ElTag>
                <ElTag type="danger" v-else>否</ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="手机号" prop="phone" width="160"></ElTableColumn>
            <ElTableColumn label="邮箱" prop="email" width="200"></ElTableColumn>
            <ElTableColumn
              label="创建时间"
              prop="createTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="200">
              <template #default="scope">
                <ElButton type="primary" link @click="handleResetPwd(row)">
                  重置密码
                </ElButton>
                <ElButton type="primary" link @click="handleSendNote(row)">
                  发送通知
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
    <PlatformMgtUserMgtComponentsCreate ref="createRef" />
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

const createRef = ref()
const form = ref({
  isSubscribe: '',
  createTime: []
})
const select = ref({
  isSubscribe: [
    { label: '是', value: '1' },
    { label: '否', value: '0' }
  ]
})
const table = ref({
  data: [],
  total: 0,
  loading: false
})

const handleCreate = () => {
  createRef.value.handleOpen()
}
const handleResetPwd = (row) => {}
const handleSendNote = (row) => {}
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
  handleGetTableData()
})
</script>

<style scoped lang="scss">
.user-mgt {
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
