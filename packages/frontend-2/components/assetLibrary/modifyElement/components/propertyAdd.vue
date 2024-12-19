<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="属性选择"
      class="dialog"
      append-to-body
      draggable
      @close="handleClose"
      width="1100px"
    >
      <div class="filter mb-4">
        <div class="flex items-center gap-4">
          <div class="filter-item">
            <span class="el-form-item__label">属性集</span>
            <ElSelect
              v-model="form.tag"
              placeholder="选择属性集"
              clearable
              filterable
              multiple
              size="default"
              class="!w-[240px]"
              max-collapse-tags="2"
              collapse-tags
              collapse-tags-tooltip
              @change="handleGetPropertyList"
            >
              <ElOption
                v-for="{ tag, id, tagColor } in select.tag"
                :key="id"
                :label="tag"
                :value="tag"
              >
                <PropertyTag :name="tag" :color="tagColor"></PropertyTag>
              </ElOption>
            </ElSelect>
          </div>
          <div class="filter-item">
            <span class="el-form-item__label">参数组</span>
            <ElSelect
              v-model="form.parameters"
              placeholder="选择业务参数组"
              clearable
              filterable
              size="default"
              class="!w-[200px]"
              @change="handleGetPropertyList"
            >
              <ElOption
                v-for="{ value, label } in select.parameters"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </div>
        </div>
        <div class="filter-item">
          <ElInput
            v-model="form.name"
            placeholder="搜索名称"
            clearable
            prefix-icon="Search"
            size="default"
            @input="debounceSearch"
          ></ElInput>
        </div>
      </div>
      <div class="table">
        <ElTable
          ref="tableRef"
          :data="table.data"
          @selection-change="handleSelectionChange"
          max-height="460"
          :loading="table.loading"
        >
          <ElTableColumn type="selection" />
          <ElTableColumn label="属性名称" prop="name" show-overflow-tooltip />
          <ElTableColumn label="版本" prop="version" width="80" />
          <ElTableColumn label="单位" prop="units" width="80" />
          <ElTableColumn label="数据类型" prop="dataType" width="100" />
          <ElTableColumn label="参数类型" prop="parameterType" />
          <ElTableColumn label="参数组" prop="parameters" width="220" />
          <ElTableColumn label="Category" prop="category" show-overflow-tooltip />
        </ElTable>
      </div>
      <template #footer>
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          size="default"
          type="primary"
          @click="handleConfirm"
          :disabled="!table.selection.length"
        >
          添加
        </ElButton>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { debounce, pickBy } from 'lodash-es'

const props: any = defineProps({
  data: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

const emits = defineEmits(['success'])
const fetchService = new FetchService()

const appStore = useAppStore()

const debounceSearch = debounce(() => handleGetPropertyList(), 300)

const tableRef = ref()
const dialog = ref({
  visible: false
})

const form = ref({
  tag: [],
  parameters: '',
  name: ''
})

const table = ref({
  data: [
    {
      name: '桩深度',
      version: 'V1.0',
      units: 'm',
      dataType: '数值',
      parameterType: '对象参数',
      parameters: '施工信息',
      category: ''
    }
  ],
  selection: [],
  loading: true
})

const select: any = ref({
  ...appStore.dictSelect,
  tag: []
})

const queryId = computed(() => {
  return useRoute().query.id
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
  table.value = {
    ...unref(table),
    selection: []
  }
  tableRef.value.clearSelection()
}
const handleSelectionChange = (selection: any) => {
  table.value = {
    ...unref(table),
    selection
  }
}

const handleConfirm = async () => {
  const { selection } = unref(table)
  const pid = queryId.value || props.data.infoEncoding.form.id
  const params = selection.map((item: any) => {
    return {
      name: item.name,
      type: item.parameters,
      pid
    }
  })
  const { success, data } = (await fetchService.post(
    '/sp/elementLibrary/addProperties.do',
    params
  )) as any
  if (success) {
    ElMessage.success('添加成功')
    debugger
    emits('success')
    handleClose()
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleGetPropertyList = async () => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    let params = {
      currentPage: 1,
      pageSize: 1000,
      ...unref(form)
    }
    params = pickBy(params, (v) => (Array.isArray(v) ? v.length > 0 : !!v))
    const { success, data } = (await fetchService.post(
      '/sp/library/filterLib.do',
      params
    )) as any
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

const handleGetPropertySet = async () => {
  const { success, data } = (await fetchService.get(
    '/sp/library/getAllLibraryTag.do'
  )) as any
  if (success) {
    select.value = {
      ...unref(select),
      tag: data
    }
  }
}

onMounted(() => {
  handleGetPropertySet()
  handleGetPropertyList()
})
defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  &-item {
    display: flex;
    label {
      display: inline-block;
    }
  }
}
</style>
