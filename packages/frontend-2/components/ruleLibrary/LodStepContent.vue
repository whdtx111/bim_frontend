<template>
  <div class="lod">
    <section class="title">
      <span>通过构件几何对比分析</span>
      <span class="sub">（将BOM表与构件进行零件对比校验）</span>
    </section>
    <section class="table mt-4">
      <ElTable :data="parametersLod">
        <ElTableColumn type="index" width="55" label="序号"></ElTableColumn>
        <ElTableColumn prop="branch" label="选择模型">
          <template #default="{ row, $index }">
            <ElSelect
              v-model="row.branch"
              placeholder="选择模型"
              clearable
              filterable
              @change="handleFieldChange(row, $index, 'branch')"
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
        <ElTableColumn prop="file" label="选择BOM表">
          <template #default="{ row, $index }">
            <ElSelect
              v-model="row.file"
              placeholder="选择BOM表"
              clearable
              filterable
              @change="handleFieldChange(row, $index, 'file')"
            >
              <ElOption
                v-for="{ value, label } in select.file"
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
    <section class="mt-4">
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
  parametersLod: {
    type: Array
  },
  data: {
    type: Array
  },
  select: {
    type: Object
  }
})

const handleFieldChange = (row, rowIndex, field) => {
  const { data } = unref(props)
  const dataMap = data.map((dataItem: any) => {
    dataItem.parametersLod.forEach((lodItem, lodIndex) => {
      if (rowIndex === lodIndex) {
        lodItem[field] = row[field]
        if (field === 'branch') {
          const [streamId, branchId] = row[field]?.split('_')
          lodItem.streamId = streamId
          lodItem.branchId = branchId
        }
      }
    })
    return dataItem
  })
  emits('update:data', dataMap)
}

const handleAdd = () => {
  const lodItem = {
    branchId: '',
    streamId: '',
    branch: '',
    file: ''
  }
  const { data } = unref(props)
  const [{ parametersLod = [] } = {}] = data
  parametersLod.push(lodItem)
  const dataMap = data.map((item: any) => {
    item.parametersLod = parametersLod
    return item
  })

  emits('update:data', dataMap)
}

const handleDelete = (index: number) => {
  const { data } = unref(props)
  const [{ parametersLod = [] } = {}] = data
  parametersLod.splice(index, 1)
  const dataMap = data.map((item: any) => {
    item.parametersLod = lod
    return item
  })
  emits('update:data', dataMap)
}

onMounted(() => {})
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
