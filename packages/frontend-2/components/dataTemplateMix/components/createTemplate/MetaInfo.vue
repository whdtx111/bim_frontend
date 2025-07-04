<template>
  <section class="table">
    <ElTable :data="table.data" max-height="400">
      <ElTableColumn label="序号" width="60">
        <template #default="scope">
          <span>{{ scope.$index + 1 }}</span>
        </template>
      </ElTableColumn>
      <!--          <ElTableColumn prop="notion" label="模板元数据说明书" width="150">
                  <template #default="scope">
                    <span>{{ scope.row.notion }}</span>
                  </template>
                </ElTableColumn>-->
      <ElTableColumn prop="name" label="元数据名称" width="160">
        <template #default="scope">
          <span>{{ scope.row.name }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="value" label="元数据信息" width="240">
        <template #header>
          <span class="flex items-center">
            <span>元数据信息</span>
            <ElIcon size="14" class="ml-1">
              <Edit />
            </ElIcon>
          </span>
        </template>
        <template #default="{ row }">
          <div v-if="row.isEdit">
            <template v-if="row.value === 'template_publishDate'">
              <ElDatePicker
                :ref="setRef"
                v-model="form[row.value]"
                value-format="YYYY-MM-DD"
                @blur="row.isEdit = false"
              ></ElDatePicker>
            </template>
            <template v-else-if="row.value === 'useable'">
              <ElSelect
                :ref="setRef"
                v-model="form[row.value]"
                @blur="row.isEdit = false"
              >
                <ElOption
                  v-for="item in select.useable"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </template>
            <ElInput
              v-else
              :ref="setRef"
              v-model="form[row.value]"
              placeholder="输入元数据信息"
              clearable
              @blur="row.isEdit = false"
            />
          </div>
          <div v-else class="edit-trigger" @click="row.isEdit = true">
            <span v-if="form[row.value]">{{ form[row.value] }}</span>
            <span v-else class="placeholder">请输入</span>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="range" label="值范围" width="120">
        <template #default="scope">
          <span>{{ scope.row.range }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="type" label="数据类型">
        <template #default="scope">
          <span>{{ scope.row.type }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="unit" label="计量单位">
        <template #default="scope">
          <span>{{ scope.row.unit }}</span>
        </template>
      </ElTableColumn>
    </ElTable>
  </section>
</template>

<script lang="ts" setup>
import { ElDatePicker, type ElTable } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()
const { templateTree } = storeToRefs(dataTemplateMixStore)

const table = ref({
  data: templateTree.value.templateMetaData
})

const form = ref({})

const select: any = ref({
  useable: [
    { value: '是', label: '是' },
    { value: '否', label: '否' }
  ]
})

const setRef = (el: any) => {
  if (el) {
    el.focus?.()
  }
}

const handleSetMetaForm = () => {
  const {
    currentNode: {
      data: { detail = '' }
    }
  } = templateTree.value
  if (detail) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const detailObj = JSON.parse(detail)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    for (const key of Object.keys(detailObj)) {
      form.value = {
        ...unref(form),
        [key]: detailObj[key]
      }
    }
  }
}

defineExpose({
  handleSetMetaForm,
  form
})
</script>

<style scoped lang="scss">
.table {
  .edit-trigger {
    height: 24px;
    border-radius: 4px;

    &:hover {
      border-color: var(--el-color-primary);
      box-shadow: 0 0 0 1px #409eff inset;
      background-color: var(--el-input-bg-color, var(--el-fill-color-blank));
    }
    .placeholder {
      color: #c0c4cc;
      /* regular/base */
      font-family: Inter;
      font-size: 14px;
      font-style: normal;
      font-weight: 400;
    }
  }
}
</style>
