<template>
  <ElRow class="table w-full">
    <ElTable :data="parameters" max-height="400">
      <ElTableColumn type="index" width="55" label="序号"></ElTableColumn>
      <ElTableColumn prop="name" label="属性名称">
        <template #default="{ row }">
          <div class="flex items-center gap-2">
            <i class="iconfont icon-shuxing"></i>
            <ElInput
              v-model="row.name"
              placeholder="输入属性名称"
              maxlength="50"
              show-word-limit
              clearable
            ></ElInput>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="relation" label="校验关系">
        <template #default="{ row }">
          <ElSelect
            v-model="row.relation"
            placeholder="选择校验关系"
            clearable
            filterable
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
          <ElInput
            v-else
            v-model="row.value1"
            placeholder="输入属性值"
            maxlength="100"
            show-word-limit
            clearable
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
              <ElButton link type="danger" icon="Delete">删除</ElButton>
            </template>
          </ElPopconfirm>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElRow>
  <ElRow class="mt-4">
    <ElButton plain icon="CirclePlus" size="default" @click="handleAdd">
      添加校验项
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

const handleAdd = () => {
  // eslint-disable-next-line vue/no-mutating-props
  props.parameters?.push({ name: '', relation: '', value1: '', value2: '' })
}

const handleDelete = (index: number) => {
  // eslint-disable-next-line vue/no-mutating-props
  props.parameters?.splice(index, 1)
}
</script>

<style scoped lang="scss"></style>
