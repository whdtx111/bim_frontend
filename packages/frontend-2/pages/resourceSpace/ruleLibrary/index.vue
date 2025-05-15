<template>
  <div class="rule-library">
    <section class="page-title mb-3">
      <span class="title">规则库</span>
    </section>
    <section class="rule-table">
      <div class="table-header">
        <div class="filter-area">
          <ElForm inline :model="form" class="form-inline" size="default">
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
                  v-for="item in select.EbsStatus"
                  :label="item.label"
                  :value="item.value"
                  :index="item.value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="权限">
              <ElSelect
                v-model="form.auth"
                placeholder="请选择"
                clearable
                @change="handleGetTableData"
              >
                <ElOption
                  v-for="item in select.EbsAuthList"
                  :label="item.label"
                  :value="item.value"
                  :index="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </div>
        <div class="operation-area">
          <ElInput
            v-model="form.name"
            placeholder="搜索"
            :prefix-icon="Search"
            clearable
            size="default"
            class="!w-[320px] pl-3"
            @input="debounceSearch"
          ></ElInput>
          <ElDivider direction="vertical"></ElDivider>
          <ElButton
            icon="CirclePlus"
            type="primary"
            size="default"
            @click="handleCreate"
          >
            创建规则
          </ElButton>
        </div>
      </div>
      <div class="table-content table">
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
              <ElTableColumn label="分类系统名称" prop="name" width="240">
                <template #default="{ row }">
                  <div class="flex items-center gap-1" @click="handleView(row.id)">
                    <svg class="icon svg-icon icon-bianma" aria-hidden="true">
                      <use xlink:href="#icon-bianma"></use>
                    </svg>
                    <ElText size="default" type="primary" class="cursor-pointer">
                      {{ row.name }}
                    </ElText>
                  </div>
                </template>
              </ElTableColumn>
              <ElTableColumn label="项目" prop="streamIds">
                <template #default="{ row }">
                  <span>{{ handleGetDictLabel(select.project, row.streamIds) }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="权限" prop="auth" width="120">
                <template #default="{ row }">
                  <span>{{ handleGetDictLabel(select.EbsAuthList, row.auth) }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="状态" prop="status" width="120">
                <template #default="{ row }">
                  <ElTag v-if="row.status?.toString() === '1'" type="success">
                    已发布
                  </ElTag>
                  <ElTag v-else type="danger">未发布</ElTag>
                </template>
              </ElTableColumn>
              <ElTableColumn label="创建人" prop="user" width="140" />
              <ElTableColumn label="来源" prop="source" width="120">
                <template #default="{ row }">
                  <span>
                    {{ handleGetDictLabel(select.EbsSourceList, row.source) }}
                  </span>
                </template>
              </ElTableColumn>
              <ElTableColumn width="200" label="操作">
                <template #default="scope">
                  <ElButton
                    v-if="scope.row.source === 'user'"
                    type="primary"
                    link
                    @click="handleEdit(scope.row.id)"
                  >
                    编辑
                  </ElButton>
                  <ElButton type="primary" link @click="handleCopy(scope.row)">
                    复制引用
                  </ElButton>
                  <ElPopconfirm
                    v-if="scope.row.source === 'user'"
                    width="220"
                    confirm-button-text="确认"
                    cancel-button-text="取消"
                    icon="InfoFilled"
                    icon-color="#626AEF"
                    title="是否确认删除？"
                    @confirm="handleDelete(scope.row)"
                  >
                    >
                    <template #reference>
                      <ElButton type="danger" link>删除</ElButton>
                    </template>
                  </ElPopconfirm>
                </template>
              </ElTableColumn>
            </ElTable>
          </template>
        </ElAutoResizer>
      </div>
      <div class="table-footer">
        <PlatformMgtComponentsPagination
          ref="paginationRef"
          :total="table.total"
          :table-data="table.data"
          @size-change="handleGetTableData"
          @current-change="handleGetTableData"
        />
      </div>
    </section>
    <RuleLibraryCreate ref="createRef" />
  </div>
</template>

<script lang="ts" setup>
import { useDict } from '~/lib/common/helpers/dict'
import { Search } from '@element-plus/icons-vue'
import {
  ElButton,
  ElDivider,
  ElEmpty,
  ElPopconfirm,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { debounce } from 'lodash-es'

const router = useRouter()
const { activeUser } = useActiveUser()
const { EbsStatus, EbsAuthList, EbsSourceList } = useDict()

const fetchService = new FetchService()

const debounceSearch = debounce(() => handleGetTableData(), 300)

const paginationRef = ref()
const createRef = ref()
const form = ref({
  status: '',
  auth: '',
  name: ''
})

const select = ref({
  EbsStatus,
  EbsAuthList,
  EbsSourceList,
  project: []
})

const table = ref({
  data: [],
  total: 0,
  loading: false
})

const handleGetDictLabel = (
  list: Array<any>,
  value: any,
  filterField = 'value',
  mapField = 'label'
) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return Array.isArray(value)
    ? list
        .filter((item: any) => value.includes(item[filterField]))
        .map((item: any) => item[mapField])
        .join(' ，')
    : list.find((item: any) => item[filterField] === value)?.[mapField]
}
const handleCreate = () => {
  createRef.value.handleOpen({
    select: unref(select)
  })
}

const handleView = (id: string) => {
  router.push(`/resourceSpace/ruleLibrary/modify/${id}?isEdit=0`)
}
const handleEdit = (id: string) => {
  router.push(`/resourceSpace/ruleLibrary/modify/${id}?isEdit=1`)
}
const handleCopy = async (row: any) => {
  const id: string = await handleCreateServer(row)
  handleEdit(id)
}

const handleCreateServer = async (row) => {
  const { name, streamIds, user, auth, description } = row
  const params = {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    name: `${name}_copy`,
    streamIds,
    user,
    auth,
    description,
    source: 'user'
  }
  const { success, data } = (await fetchService.post(
    '/sp/rulesLibrary/addRulesLibrary.do',
    params
  )) as any
  if (success) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data
  }
}

const handleDelete = async (row: any) => {
  const params = {
    id: row.id
  }
  const { success, msg } = (await fetchService.bodyPost(
    '/sp/rulesLibrary/deleteRulesLibrary.do',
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
    const {
      pagination: { currentPage, pageSize }
    } = paginationRef.value
    const params = {
      ...unref(form),
      currentPage,
      pageSize
    }
    const { success, data } = (await fetchService.get(
      '/sp/rulesLibrary/filterRulesLibrary.do',
      params
    )) as any
    if (success) {
      const { pageRulesLibrary, total } = data
      table.value = {
        ...unref(table),
        data: pageRulesLibrary ?? [],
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

const handleGetProjects = async () => {
  const params = {
    userId: activeUser.value.id,
    roles: 'stream:owner,stream:contributor'
  }
  const { code, data } = (await fetchService.get('/bff/psql/userStream', params)) as any
  if (code === 200) {
    select.value = {
      ...unref(select),
      project: data?.map((item: any) => {
        return {
          label: item.name,
          value: item.id
        }
      })
    }
  }
}

onMounted(() => {
  handleGetProjects()
  handleGetTableData()
})
</script>

<style scoped lang="scss">
.rule-library {
  padding: 12px;
  height: 100%;

  .page-title {
    display: flex;
    align-items: center;
    gap: 10px;

    > .title {
      font-size: 24px;
      font-weight: 700;
      text-align: left;
      color: var(--text-1, #1d2129);
    }
  }

  .rule-table {
    position: relative;
    width: 100%;
    height: calc(100% - 48px);
    * {
      font-size: 14px;
    }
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
        .el-divider--vertical {
          height: 32px;
        }
      }
    }

    .table-content {
      height: calc(100% - 44px - 50px);
      box-shadow: 0px 0px 12px 0px #0000001f;
      // overflow-y: auto;
      .icon-bianma {
        font-size: 20px;
      }
      .el-button {
        &.is-disabled {
          color: rgba(208, 213, 221, 1);
        }
      }
    }

    .table-footer {
      position: absolute;
      height: 50px;
      width: calc(100%);
    }
  }
}
</style>
