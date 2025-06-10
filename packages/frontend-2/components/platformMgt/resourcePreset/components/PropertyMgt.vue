<template>
  <div class="property-mgt">
    <section class="table-header">
      <div class="filter-area">
        <span>{{ `共${table.data.length}条` }}</span>
      </div>
      <div class="operation-area">
        <ElInput
          placeholder="搜索名称"
          v-model="form.name"
          class="w-[200px]"
          size="default"
          clearable
          @input="debounceInput"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton icon="Plus" type="primary" size="default" @click="handleCreate">
          新增属性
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
              <ElEmpty description="没有找到相关数据" />
            </template>
            <ElTableColumn
              label="业务参数组"
              prop="parameters"
              width="200"
            ></ElTableColumn>
            <ElTableColumn label="专业分类" prop="type" width="134"></ElTableColumn>
            <ElTableColumn label="类别映射" prop="category" width="180">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.category" :length="18" />
              </template>
            </ElTableColumn>
            <ElTableColumn label="名称" prop="name" width="134">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.name" :length="10" />
              </template>
            </ElTableColumn>
            <ElTableColumn label="单位" prop="units" width="84"></ElTableColumn>
            <ElTableColumn label="LOD" prop="lod" width="84"></ElTableColumn>
            <ElTableColumn label="版本" prop="version" width="84"></ElTableColumn>
            <ElTableColumn label="数据类型" prop="dataType" width="134"></ElTableColumn>
            <ElTableColumn label="参数类型" prop="parameterType"></ElTableColumn>
            <ElTableColumn
              label="Revit参数组"
              prop="revitParameters"
              width="134"
            ></ElTableColumn>
            <ElTableColumn label="描述" prop="detail" width="134">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.detail" :length="7" />
              </template>
            </ElTableColumn>
            <ElTableColumn
              prop="tag"
              label="属性集"
              :filters="propertiesFilters"
              :filter-method="filterTag"
              filter-placement="bottom-end"
              width="200"
            >
              <template #default="scope">
                <PropertyTableTags
                  :tags="scope.row.tag"
                  :length="1"
                  :properties="properties"
                ></PropertyTableTags>
              </template>
            </ElTableColumn>
            <ElTableColumn label="操作" width="110" fixed="right">
              <template #default="scope">
                <ElButton type="primary" link @click="handleEdit(scope.row.id)">
                  编辑
                </ElButton>
                <ElPopconfirm
                  width="220"
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon="InfoFilled"
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  @confirm="handleDelete(scope.row.id)"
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
    </section>
    <TemplateComponentAddPropertyDialog
      ref="addPropertyDialogRef"
      :id="currentId"
      source="SMARTLINK"
      @success="handleGetPropertyList"
      parameterTypeEnable
    />
  </div>
</template>

<script lang="ts" setup>
import {
  ElButton,
  ElDivider,
  ElEmpty,
  ElIcon,
  ElInput,
  ElPopconfirm,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { debounce } from 'lodash-es'
import { deleteProperties } from '~/lib/auth/services/property'
const fetchService = new FetchService()

const form = ref({
  name: ''
})
const table = ref({
  data: [],
  loading: false
})

const addPropertyDialogRef = ref()
const currentId = ref<string>('')

const debounceInput = debounce(() => handleGetPropertyList(), 500)

const handleCreate = () => {
  currentId.value = ''
  nextTick(() => {
    addPropertyDialogRef.value.handleOpen()
    addPropertyDialogRef.value.handleSetForm()
  })
}

const handleEdit = (id: string) => {
  currentId.value = id
  nextTick(() => {
    addPropertyDialogRef.value.handleOpen()
    addPropertyDialogRef.value.handleSetForm()
  })
}

const handleDelete = async (id: string) => {
  const url = `/sp/library/deleteLibrariesByIds.do`
  const { success, msg } = await fetchService.bodyPost(url, { ids: [id] })
  if (success) {
    await handleGetPropertyList()
  } else {
    ElMessage.error(msg)
  }
}

const handleGetPropertyList = async () => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    const { name } = unref(form)
    const params = {
      name,
      source: 'SMARTLINK',
      currentPage: 1,
      pageSize: 1000
    }
    const { success, data } = await fetchService.post(
      `/sp/library/filterLib.do`,
      params
    )
    if (success) {
      table.value = {
        ...unref(table),
        data: data?.pageLib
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
  handleGetPropertyList()
})
</script>

<style scoped lang="scss">
.property-mgt {
  height: 100%;
  .table-header {
    display: flex;
    justify-content: space-between;
    .filter-area {
      display: flex;
      align-items: center;
    }
    .operation-area {
      display: flex;
      align-items: center;
    }
  }
  .table-content {
    height: calc(100% - 32px);
    padding-top: 12px;
  }
}
</style>
