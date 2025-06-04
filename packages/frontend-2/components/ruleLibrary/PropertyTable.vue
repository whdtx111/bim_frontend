<template>
  <ElRow class="table w-full">
    <ElTable :data="parameters">
      <ElTableColumn type="index" width="55" label="序号"></ElTableColumn>
      <ElTableColumn prop="name" label="属性名称">
        <template #default="{ row }">
          <div class="flex items-center gap-2">
            <i class="iconfont icon-shuxing"></i>
            <ElInput
              v-model="row.name"
              placeholder="输入属性名称"
              maxlength="50"
              clearable
            ></ElInput>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="relation" label="校验关系" width="180">
        <template #default="{ row }">
          <ElSelect
            v-model="row.relation"
            placeholder="选择校验关系"
            clearable
            filterable
            @change="handleRelationChange(row)"
          >
            <ElOption
              v-for="{ value, label } in select.validateRule"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="value1" label="属性值">
        <template #default="{ row }">
          <template v-if="row.relation === 'Between'">
            <div class="flex items-center">
              <ElInputNumber
                v-model="row.value1"
                controls-position="right"
                class="flex-1"
              ></ElInputNumber>
              <ElDivider class="!m-0 !w-[20px] !mx-3 !border-t-2"></ElDivider>
              <ElInputNumber
                v-model="row.value2"
                controls-position="right"
                class="flex-1"
              ></ElInputNumber>
            </div>
          </template>
          <template
            v-else-if="['Equals', 'GreaterThan', 'LessThan'].includes(row.relation)"
          >
            <ElInputNumber
              v-model="row.value1"
              controls-position="right"
              class="!flex-1 !w-full"
            ></ElInputNumber>
          </template>
          <ElInput
            v-else
            v-model="row.value1"
            placeholder="输入属性值"
            maxlength="100"
            clearable
            :disabled="row.relation === 'IsDefined'"
          ></ElInput>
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
  </ElRow>
  <ElRow class="mt-4">
    <ElButton plain size="default" @click="handleAdd">
      <span class="flex gap-1">
        <span><i class="el-icon iconfont icon-plus-circle"></i></span>
        <span>添加校验项</span>
      </span>
    </ElButton>
  </ElRow>
</template>

<script lang="ts" setup>
import { useDict } from '~/lib/common/helpers/dict'

const { validateRule } = useDict()

const props = defineProps({
  parameters: {
    type: Object
  }
})

const select = ref({
  validateRule
})

const handleRelationChange = (row: any) => {
  if (row.relation === 'IsDefined') {
    row.value1 = '/'
  }
}

const handleAdd = () => {
  // eslint-disable-next-line vue/no-mutating-props
  props.parameters?.push({ name: '', relation: '', value1: '', value2: '' })
}

const handleDelete = (index: number) => {
  // eslint-disable-next-line vue/no-mutating-props
  props.parameters?.splice(index, 1)
}
</script>

<style scoped lang="scss">
:deep .el-table {
  border: 1px solid #d0d5dd;
  border-radius: 4px;
  .el-table__inner-wrapper {
    &::before {
      display: none;
    }
  }
}
</style>
