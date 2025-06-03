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
            <ElSelect
              v-model="form.isOrder"
              placeholder="请选择"
              clearable
              @change="handleGetTableData"
            >
              <ElOption
                v-for="{ value, label } in select.isOrder"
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
        <ElInput
          v-model="form.filterInput"
          placeholder="搜索用户名称、手机号、邮箱"
          class="!w-[300px]"
          size="default"
          clearable
          @input="debounceSearch"
        >
          <template #prefix>
            <ElIcon>
              <Search />
            </ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton icon="Plus" type="primary" size="default" @click="handleCreate">
          创建用户
        </ElButton>
        <ElButton
          v-show="table.selection.length > 0"
          icon="Delete"
          type="danger"
          size="default"
          @click="handleDeleteBatch"
        >
          批量删除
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
            row-key="id"
            :height="height"
            show-overflow-tooltip
            @selection-change="handleSelectionChange"
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn type="selection" reserve-selection></ElTableColumn>
            <ElTableColumn label="用户名称" prop="name">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.avatar" size="small"></ElAvatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="是否订阅" prop="isOrder" width="120">
              <template #default="{ row }">
                <ElTag v-if="Boolean(Number(row.isOrder))" type="success">是</ElTag>
                <ElTag v-else type="danger">否</ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="手机号" prop="phone" width="160"></ElTableColumn>
            <ElTableColumn label="邮箱" prop="email" width="300"></ElTableColumn>
            <ElTableColumn
              label="创建时间"
              prop="createdAt"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="操作" prop="operate" width="200">
              <template #default="{ row }">
                <ElButton type="primary" link @click="handleResetPwd(row)">
                  重置密码
                </ElButton>
                <ElButton type="primary" link disabled @click="handleSendNote(row)">
                  发送通知
                </ElButton>
                <ElButton
                  type="danger"
                  link
                  :disabled="handleIsAdminUser(row.email)"
                  @click="handleDelete([row])"
                >
                  删除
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
    <PlatformMgtUserMgtComponentsCreate ref="createRef" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
import { ElText } from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { debounce } from 'lodash-es'
import { useUserStore } from '~/store/user'

const userStore = useUserStore()
const fetchService = new FetchService()

const debounceSearch = debounce(() => handleGetTableData(), 300)
const createRef = ref()
const tableRef = ref()
const paginationRef = ref()
const form = ref({
  isOrder: '',
  filterInput: '',
  createTime: []
})
const select = ref({
  isOrder: [
    { label: '是', value: '1' },
    { label: '否', value: '0' }
  ]
})
const table = ref({
  data: [],
  selection: [],
  total: 0,
  loading: false
})

const handleIsAdminUser = (email: string) => {
  return userStore.platformAdminEmailAllowList.includes(email) as boolean
}

const handleSelectionChange = (selection: any) => {
  table.value = {
    ...unref(table),
    selection: selection.some((item: any) =>
      userStore.platformAdminEmailAllowList.includes(item.email)
    )
      ? []
      : selection
  }
}

const handleCreate = () => {
  createRef.value.handleOpen()
}
const handleResetPwd = (row) => {
  const message = () =>
    h('div', { class: 'flex items-center gap-2' }, [
      h('div', { class: 'flex' }, [h('span', {}, '是否把用户')]),
      h(
        ElText,
        {
          type: 'danger',
          class: '!px-0',
          size: 'default'
        },
        row.name
      ),
      h('span', '密码重置为'),
      h(
        ElText,
        {
          type: 'primary',
          class: '!px-0',
          size: 'default'
        },
        'ZL1123456'
      )
    ])
  ElMessageBox({
    title: '提示',
    message,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    showCancelButton: true,
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      id: ''
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/role/deleteRoleById.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleClearSelection = () => {
  tableRef.value.clearSelection()
  table.value = {
    ...unref(table),
    selection: []
  }
}

const handleSendNote = (row) => {}

const handleDeleteBatch = () => {
  const { selection } = unref(table)
  handleDelete(selection)
}
const handleDelete = (rows: any) => {
  const message = () =>
    h('div', { class: 'block items-center gap-2' }, [
      // 第一部分：提示语
      rows.length > 1
        ? h('span', { class: 'inline-block' }, [
            h('span', {}, '是否确认删除这'),
            h(ElText, { type: 'danger', class: '!px-1 font-bold' }, rows.length),
            h('span', {}, '个用户')
          ])
        : h('span', { class: 'inline-block' }, [h('span', {}, '是否确认删除用户')]),

      // 第二部分：动态内容（仅在 rows.length > 0 时渲染）
      ...(rows.length === 1
        ? rows
            .flatMap((row: any, index: number) => [
              h(
                ElText,
                {
                  type: 'danger',
                  class: '!px-1 font-bold',
                  size: 'default',
                  key: row.id
                },
                row.name
              ),
              // 添加逗号（非最后一项时显示）
              index < rows.length - 1 &&
                h('span', { style: { display: 'inline' } }, ',')
            ])
            .filter(Boolean)
        : [])
    ])
  ElMessageBox({
    title: '提示',
    message,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    showCancelButton: true,
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  })
    .then(async () => {
      const params = {
        ids: rows.map((item: any) => item.id)
      }
      const { success, msg } = (await fetchService.post(
        '/sp/subscription/deleteUser.do',
        params
      )) as any
      if (success) {
        ElMessage.success('操作成功')
        handleClearSelection()
        await handleGetTableData()
      } else {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        ElMessage.error(msg)
      }
    })
    .catch((action: any) => {
      handleClearSelection()
    })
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
    const { isOrder, createTime, filterInput } = unref(form)
    const [startTime = '', endTime = ''] = createTime ?? []
    const {
      pagination: { currentPage, pageSize }
    } = paginationRef.value
    const params = {
      isOrder,
      startTime,
      endTime,
      currentPage,
      pageSize,
      filterInput
    }
    const { success, data } = (await fetchService.get(
      '/sp/subscription/filterSubscriptionUsers.do',
      params
    )) as any
    if (success) {
      const { records = [], total } = data
      table.value = {
        ...unref(table),
        data: records ?? [],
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
        display: flex;
        align-items: center;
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
