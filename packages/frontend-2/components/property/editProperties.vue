<template>
  <ClientOnly>
    <ElDialog
      v-model="visible"
      title="编辑属性集"
      width="1030"
      class="dialog dialog-content"
      @close="closeDialog"
    >
      <div class="edit-properties-content">
        <div class="list">
          <div class="list-header item">
            <h3>属性集列表</h3>
            <div>
              <ElButton
                type="text"
                link
                icon="CirclePlus"
                plain
                @click="openCreateProperties"
                size="default"
              />
            </div>
          </div>
          <div
            v-for="(item, index) in properties"
            @click="targetProperties = item"
            :class="`item ${targetProperties.id == item.id ? 'on' : ''}`"
          >
            {{ item.tag }}
            <ElPopconfirm
              width="220"
              confirm-button-text="确认"
              cancel-button-text="取消"
              icon="InfoFilled"
              icon-color="#626AEF"
              title="是否确认删除？"
              @confirm="deleteProperties(item.id, index)"
            >
              >
              <template #reference>
                <ElButton primary type="danger" icon="Delete" link></ElButton>
              </template>
            </ElPopconfirm>
          </div>
        </div>
        <div class="table-list table">
          <div class="properties-detail">
            <ElForm v-model="targetProperties" :inline="true" size="default">
              <ElFormItem label="属性集名称" prop="tag">
                <ElInput
                  v-model="targetProperties.tag"
                  style="width: 120px"
                  size="default"
                  :maxlength="10"
                  :minlength="1"
                  @blur="($event) => updateTargetProperties('tag', $event)"
                />
              </ElFormItem>
              <ElFormItem label="属性集颜色" prop="tagColor">
                <ElColorPicker
                  v-model="targetProperties.tagColor"
                  size="default"
                  color-format="rgb"
                  @change="($event) => updateTargetProperties('tagColor', $event)"
                />
              </ElFormItem>
            </ElForm>
          </div>
          <div class="table-header">
            <label>属性项列表</label>
          </div>
          <ElTable :data="tableData" height="500">
            <ElTableColumn label="category" prop="category" width="150">
              <template #default="scope">
                <ElTooltip :content="scope.row.category" effect="dark" placement="top">
                  <span>
                    {{
                      scope.row.category.length > 10
                        ? scope.row.category.slice(0, 10) + '...'
                        : scope.row.category
                    }}
                  </span>
                </ElTooltip>
              </template>
            </ElTableColumn>
            <ElTableColumn label="名称" prop="name" width="150"></ElTableColumn>
            <ElTableColumn label="单位" prop="units" width="60"></ElTableColumn>
            <ElTableColumn align="right" label="操作" width="60">
              <template #default="scope">
                <ElPopconfirm
                  width="220"
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon="InfoFilled"
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  @confirm="unBindRow(scope.row.id)"
                >
                  >
                  <template #reference>
                    <ElButton primary type="danger" link>删除</ElButton>
                  </template>
                </ElPopconfirm>
              </template>
            </ElTableColumn>
          </ElTable>
        </div>
        <div class="user-property-table table">
          <h3 style="margin-left: 12px">用户字典</h3>
          <div style="display: flex; flex-direction: row-reverse; padding-right: 12px">
            <ElFormItem label="参数组" size="default">
              <ElSelect
                size="default"
                v-model="parameterGroupKeyword"
                placeholder="选择业务参数组"
                clearable
                filterable
                style="width: 150px"
              >
                <ElOption
                  v-for="{ value, label } in select.parameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
          </div>
          <ElTable :data="shownUserProperty" style="width: 100%" height="500">
            <ElTableColumn width="55">
              <template #header></template>
              <template #default="scope">
                <ElButton
                  type="text"
                  size="default"
                  icon="CirclePlus"
                  @click="bindUserProperty(scope.row.id)"
                  :disabled="checkeIsBind(scope.row.id)"
                ></ElButton>
              </template>
            </ElTableColumn>
            <ElTableColumn label="属性名称" prop="name" width="120"></ElTableColumn>
            <ElTableColumn label="单位" prop="units" width="100"></ElTableColumn>
            <ElTableColumn label="类别" prop="group" width="100"></ElTableColumn>
          </ElTable>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
  <PropertyPropertiesForm
    ref="propertiesForm"
    @saveSuccess="createProperties"
  ></PropertyPropertiesForm>
</template>
<script lang="ts" setup>
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElPopconfirm,
  ElDialog,
  ElColorPicker,
  ElTooltip
} from 'element-plus'

import {
  getAllProperties,
  unBindPropertiesWithIds,
  getPropertiesDetailById,
  getBindPropertyWithPropertiesName,
  getAllUsrPropertyList,
  bindPropertiesWithIds,
  bindPropertiesWithId,
  updateProperties,
  deletePropertiesById
} from '~~/lib/auth/services/property'
import '~/assets/css/common.scss'
import { useAppStore } from '~/lib/core/helpers/pinia'

interface Properties {
  tag: string
  tagColor: string
  id: string
}
interface Property {
  Category: string
  name: string
  units: string
  id: string
}
const properties = ref<Array<Properties>>([])
const userProperty = ref<Array<Property>>([])
const visible = ref<boolean>(false)
const userPropertyVisible = ref<boolean>(false)
const parameterGroupKeyword = ref<string>('')
const appStore = useAppStore()
console.log(appStore)
const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})
const propertiesForm = ref()

const open = async (id?: string) => {
  const res = await getAllProperties()
  properties.value = res
  if (id) {
    const matchP =
      properties.value.find((item) => item.id === id) || properties.value[0]
    const tagId = matchP?.id
    const { tag, tagColor } = matchP
    targetProperties.value.id = tagId
    targetProperties.value.tag = tag
    targetProperties.value.tagColor = tagColor
  } else {
    const matchP = properties.value[0]
    const tagId = matchP?.id
    const { tag, tagColor } = matchP
    targetProperties.value.id = tagId
    targetProperties.value.tag = tag
    targetProperties.value.tagColor = tagColor
  }
  visible.value = true
}
const targetProperties = ref<Properties>({
  id: '',
  tag: '',
  tagColor: ''
})

const getPropertiesDetail = async (id: string) => {
  const res = await getPropertiesDetailById(id)
  const { tag, tagColor } = res
  targetProperties.value.tag = tag
  targetProperties.value.tagColor = tagColor
}

const bindUserProperty = async (id: string) => {
  const res = await bindPropertiesWithId(id, targetProperties.value.tag)
  if (res) {
    loadTableData()
  }
}
const createProperties = async (params) => {
  console.log(params)
  const { tag, tagColor } = params
  const ids: string[] = []
  const res = await bindPropertiesWithIds(ids, tag, tagColor)
  if (res) {
    open()
  }
  propertiesForm.value.close()
}
const openCreateProperties = () => {
  propertiesForm.value.open()
}
const loadTableData = async () => {
  const res = await getBindPropertyWithPropertiesName(targetProperties.value.tag)
  tableData.value = res
}

const checkeIsBind = (id: string) => {
  return !!tableData.value.find((item) => item.id === id)
}
const updateTargetProperties = async (key: 'tag' | 'tagColor', $event: any) => {
  const res = await updateProperties(targetProperties.value)
  if (!res) {
    if (targetProperties.value.id) {
      getPropertiesDetail(targetProperties.value.id)
      loadTableData()
    }
  }
}

const deleteProperties = async (id: string, index: number) => {
  const res = await deletePropertiesById(id)
  if (res) {
    properties.value.splice(index, 1)
    targetProperties.value = properties.value[0]
  }
}

watch(
  () => targetProperties.value.id,
  (newVal) => {
    if (newVal) {
      getPropertiesDetail(newVal)
      loadTableData()
    }
  }
)
const tableData = ref<Array<Property>>([])
const unBindRow = async (id: string) => {
  const res = await unBindPropertiesWithIds(
    [id],
    targetProperties.value.tag,
    targetProperties.value.tagColor
  )
  if (res) {
    loadTableData()
  }
}

const bindPropeties = () => {}

onMounted(async () => {
  const params = {
    name: '',
    parameters: '',
    tag: ''
  }
  const data = await getAllUsrPropertyList(params)
  userProperty.value = data
})

const shownUserProperty = computed(() => {
  return parameterGroupKeyword.value
    ? userProperty.value.filter(
        (item) => item.parameters === (parameterGroupKeyword.value || '')
      )
    : userProperty.value
})

const emit = defineEmits<{
  (e: 'closeEditProperties'): void
}>()

const closeDialog = () => {
  emit('closeEditProperties')
}

defineExpose({ open })
</script>
<style lang="scss" scoped>
:deep(.dialog) {
  &.el-dialog {
    padding: 12px 0;
  }
}
.page-content {
  display: flex;
}
.edit-properties-content {
  display: flex;
  border: 1px solid var(--Color-Info-color-info-light-8, #e9e9eb);
  border-radius: 4px;
  .list {
    width: 180px;
    background: var(---10, #f2f4f7);

    .list-header {
      display: flex;
      justify-content: space-between;
    }

    .item {
      display: flex;
      justify-content: space-between;
      width: 180px;
      height: 42px;
      padding: 10px 16px;
      color: #4e5969;
      cursor: pointer;
    }

    .on {
      background: #ffffff;
      color: #4080ff;
    }
  }

  .table-list {
    width: 420px;
    padding: 12px 0;
    .properties-detail,
    .table-header {
      padding: 0 12px;
    }
  }

  .user-property-table {
    padding: 12px 0;
    width: 420px;
    border-left: 1px solid var(--Color-Info-color-info-light-8, #e9e9eb);
  }
}
</style>
