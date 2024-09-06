<template>
  <ClientOnly>
    <ElDialog v-model="visible" title="编辑属性集" width="640">
      <div class="edit-properties-content">
        <div class="list">
          <div
            v-for="item in properties"
            @click="targetProperties = item"
            :class="`item ${targetProperties.id == item.id} ? 'on' : ''`"
          ></div>
        </div>
        <div class="table-list table">
          <div class="properties-detail">
            <ElForm v-model="targetProperties" inline>
              <ElFormItem label="属性集名称" prop="name">
                <ElInput
                  v-model="targetProperties.name"
                  @blur="($event) => updateTargetProperties('name', $event)"
                />
              </ElFormItem>
              <ElFormItem label="属性集颜色">
                <ElInput v-model="targetProperties.color" />
              </ElFormItem>
            </ElForm>
          </div>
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
import { ElTable, ElTableColumn, ElButton, ElPopconfirm, ElDialog } from 'element-plus'
interface Properties {
  id: string
  name: string
  color: string
}
interface Property {
  Category: string
  name: string
  units: string
  id: string
}
const properties = ref<Array<Properties>>([])
const visible = ref<boolean>(false)
const open = (id?: string) => {
  visible.value = true
  if (id) {
    targetProperties.value =
      properties.value.find((item) => item.id === id) || properties.value[0]
  } else {
    targetProperties.value = properties.value[0]
  }
}
const targetProperties = ref<Properties>({
  id: '',
  name: '',
  color: ''
})

const getPropertiesDetail = () => {}

const loadTableData = () => {}

const updateTargetProperties = (key: 'name' | 'color', value: string) => {
  console.log()
}

watch(
  () => targetProperties.value.id,
  (newVal) => {
    if (newVal) {
      getPropertiesDetail()
      loadTableData()
    }
  }
)
const tableData = ref<Array<Property>>([])
const updateProperties = (key: string, value: string) => {}
const unBindRow = (id: string) => {}

const bindPropeties = () => {}

defineExpose({ open })
</script>
<style lang="scss" scoped>
.edit-properties-content {
  display: flex;
  .list {
    width: 180px;
    background: var(---10, #f2f4f7);

    .item {
    }

    .on {
      background: #ffffff;
    }
  }

  .table-list {
  }
}
</style>
