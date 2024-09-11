<template>
  <ClientOnly>
    <ElDialog
      v-model="visible"
      title="编辑属性集"
      width="640"
      class="dialog dialog-content"
    >
      <div class="edit-properties-content">
        <div class="list">
          <div
            v-for="item in properties"
            @click="targetProperties = item"
            :class="`item ${targetProperties.id == item.id ? 'on' : ''}`"
          >
            {{ item.tag }}
          </div>
        </div>
        <div class="table-list table">
          <div class="properties-detail">
            <ElForm v-model="targetProperties" :inline="true">
              <ElFormItem label="属性集名称" prop="tag">
                <ElInput
                  v-model="targetProperties.tag"
                  size="default"
                  @blur="($event) => updateTargetProperties('tag', $event)"
                />
              </ElFormItem>
              <ElFormItem label="属性集颜色" prop="tagColor">
                <ElColorPicker v-model="targetProperties.tagColor" size="default" />
              </ElFormItem>
            </ElForm>
          </div>
          <label>属性项列表</label>
          <ElTable :data="tableData" height="500">
            <ElTableColumn label="Category" prop="Category"></ElTableColumn>
            <ElTableColumn label="名称" prop="name"></ElTableColumn>
            <ElTableColumn label="单位" prop="units"></ElTableColumn>
            <ElTableColumn align="right" label="操作">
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
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import '~/assets/css/common.scss'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElPopconfirm,
  ElDialog,
  ElColorPicker
} from 'element-plus'
import {
  getAllProperties,
  unBindPropertiesWithIds,
  getPropertiesDetailById,
  getBindPropertyWithPropertiesName,
  getAllUsrPropertyList
} from '~~/lib/auth/services/property'
import '~/assets/css/common.scss'

interface Properties {
  tag: string
  tagColor: string
  id?: string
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

const loadTableData = async () => {
  const res = await getBindPropertyWithPropertiesName(targetProperties.value.tag)
  tableData.value = res
}

const updateTargetProperties = (key: 'tag' | 'tagColor', value: string) => {
  console.log()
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
const updateProperties = (key: string, value: string) => {}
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
  width:
  display: flex;
  .list {
    width: 180px;
    background: var(---10, #f2f4f7);

    .item {
      width: 100%;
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
  }
}
</style>
