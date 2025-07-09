<template>
  <div class="lod">
    <section class="alert">
      <ElAlert
        title="配置LOD校验数据来源后将校验模型内的所有部件是否符合校验标准"
        type="primary"
        show-icon
        :closable="false"
      />
    </section>
    <section class="title p-4">
      <span>通过构件几何对比分析</span>
      <span class="sub">（将BOM表与构件进行零件对比校验）</span>
    </section>
    <section class="table px-4 w-[70%]">
      <ElTable :data="data">
        <ElTableColumn type="index" width="55" label="序号"></ElTableColumn>
        <ElTableColumn prop="branch" label="选择模型">
          <template #default="{ row }">
            <ElSelect
              v-model="row.branch"
              placeholder="选择模型"
              clearable
              filterable
              size="default"
              @change="handleBranchChange(row)"
            >
              <ElOption
                v-for="{ value, label } in select.branch"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="fileId" label="选择BOM表">
          <template #default="{ row }">
            <ElSelect
              v-model="row.fileId"
              placeholder="选择BOM表"
              clearable
              filterable
              size="default"
            >
              <ElOption
                v-for="{ value, label } in row.file"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="operate" label="操作" width="80">
          <template #default="{ $index }">
            <ElPopconfirm
              width="220"
              confirm-button-text="确认"
              cancel-button-text="取消"
              icon="InfoFilled"
              icon-color="#626AEF"
              title="是否确认删除？"
              @confirm="handleDelete($index)"
            >
              >
              <template #reference>
                <ElButton link type="danger">
                  <span class="flex gap-1 items-center">
                    <span><i class="el-icon iconfont icon-shanchu !text-lg"></i></span>
                    <span>删除</span>
                  </span>
                </ElButton>
              </template>
            </ElPopconfirm>
          </template>
        </ElTableColumn>
      </ElTable>
    </section>
    <section class="m-4">
      <ElButton plain size="default" @click="handleAdd">
        <span class="flex gap-1">
          <span><i class="el-icon iconfont icon-plus-circle"></i></span>
          <span>添加校验项</span>
        </span>
      </ElButton>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const emits = defineEmits(['update:data'])
const props: any = defineProps({
  data: {
    type: Array
  },
  form: {
    type: Object
  }
})

const select = ref({
  branch: []
})

const handleGetFileList = async (row: any) => {
  const { streamId, branchId } = row
  const data = await handleGetBomListByModel({ streamId, branchId })
  return data.map((item: any) => {
    const { id, detail } = item
    return {
      value: id,
      label: detail
    }
  })
}

const handleBranchChange = async (row: any) => {
  const [streamId, branchId] = row.branch?.split('_')
  row.streamId = streamId
  row.branchId = branchId
  const file: any = await handleGetFileList(row)
  row.file = file
}

const handleAdd = () => {
  const lodItem = {
    branchId: '',
    streamId: '',
    branch: '',
    fileId: ''
  }
  const { data } = unref(props)
  data.push(lodItem)

  emits('update:data', data)
}

const handleDelete = (index: number) => {
  const { data } = unref(props)
  data.splice(index, 1)
  emits('update:data', data)
}

const handleGetBomListByModel = async ({ streamId, branchId }) => {
  const params = {
    streamId,
    branchId
  }
  const { success, data } = (await fetchService.get(
    '/bff/psql/plugin-booms/list',
    params
  )) as any
  if (success) {
    return data
  }
}

const handleGetBranchListByStreamIds = async () => {
  const {
    form: { streamIds }
  } = unref(props)
  const params = {
    streamIds
  }
  const { success, data } = (await fetchService.get(
    '/bff/psql/plugin-booms/branches',
    params
  )) as any
  if (success) {
    const branch = data.map((item: any) => {
      const { branchId, branchName, streamId, streamName } = item
      return {
        value: `${streamId}_${branchId}`,
        label: `${branchName}(${streamName})`
      }
    })
    select.value = {
      ...unref(select),
      branch
    }
  }
}

const handleFileData = async () => {
  const { data } = unref(props)
  for (const item of data) {
    const { streamId, branchId } = item
    item.branch = `${streamId}_${branchId}`
    const file: any = await handleGetFileList(item)
    item.file = file
  }
  emits('update:data', data)
}

onMounted(() => {
  handleGetBranchListByStreamIds()
  handleFileData()
})
</script>

<style scoped lang="scss">
.lod {
  width: 100%;
  > .title {
    font-weight: 600;
    font-size: 14px;
    color: #0c111d;
    > .sub {
      font-weight: 500;
      font-size: 12px;
      color: #98a2b3;
    }
  }
  :deep .el-table {
    border: 1px solid #d0d5dd;
    border-radius: 4px;
    .el-table__inner-wrapper {
      &::before {
        display: none;
      }
    }
  }
}
</style>
