<template>
  <div class="fields-mgt">
    <el-tabs tab-position="left" style="height: 200px; width: 160px" class="demo-tabs">
      <el-tab-pane
        v-for="pane in activeTabs"
        :label="pane.label"
        :name="pane.value"
        v-model="activeTab"
      ></el-tab-pane>
    </el-tabs>
    <div class="table-content">
      <section class="table">
        <ElAutoResizer>
          <template #default="{ height, width }">
            <ElTable :data="tableData" ref="tableRef" :height="height" size="default">
              <template #empty>
                <ElEmpty description="没有找到相关数据" />
              </template>
              <el-table-column type="index" width="50" />
              <ElTableColumn label="字段名称" prop="fieldName" width="250">
                <template #default="scope">
                  <ElInput
                    v-if="scope.row.isEdit"
                    v-model="scope.row.fieldName"
                    size="default"
                  />
                  <span v-else>{{ scope.row.fieldName }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="数据类型" prop="dataType" width="150">
                <template #default="scope">
                  <ElSelect
                    v-if="scope.row.isEdit"
                    v-model="scope.row.dataType"
                    placeholder="请选择"
                    clearable
                    size="default"
                  >
                    <ElOption
                      v-for="type in dataTypeOptions"
                      :label="type.label"
                      :value="type.value"
                      :index="type.value"
                    />
                  </ElSelect>
                  <span v-else>
                    {{
                      dataTypeOptions.find((op) => op.value === scope.row.dataType)
                        ?.label
                    }}
                  </span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="单位" prop="unit" width="150">
                <template #default="scope">
                  <ElSelect
                    v-if="scope.row.isEdit"
                    v-model="scope.row.unit"
                    placeholder="请选择"
                    clearable
                    size="default"
                  >
                    <ElOption
                      v-for="unit in unitOptions"
                      :label="unit.label"
                      :value="unit.value"
                      :index="unit.value"
                    />
                  </ElSelect>
                  <span v-else>{{ scope.row.unit }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="控件类型" prop="elementType" width="150">
                <template #default="scope">
                  <ElSelect
                    v-if="scope.row.isEdit"
                    v-model="scope.row.elementType"
                    placeholder="请选择"
                    clearable
                    size="default"
                  >
                    <ElOption
                      v-for="element in elementOptions"
                      :label="element.label"
                      :value="element.value"
                      :index="element.value"
                    />
                  </ElSelect>
                  <span v-else>
                    {{
                      elementOptions.find((op) => op.value === scope.row.elementType)
                        ?.label
                    }}
                  </span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="字段值" prop="fieldValue">
                <template #default="scope">
                  <ElInput
                    v-if="
                      scope.row.isEdit && ['ElSelect'].includes(scope.row.elementType)
                    "
                    v-model="scope.row.fieldValue"
                    size="default"
                    placeholder='字段值以","作为分割符'
                  />
                  <span v-else>{{ scope.row.fieldValue }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="是否必填" prop="required" width="100">
                <template #default="scope">
                  <ElSelect
                    v-if="scope.row.isEdit"
                    v-model="scope.row.required"
                    size="default"
                  >
                    <ElOption
                      v-for="option in [true, false]"
                      :label="option ? '是' : '否'"
                      :value="option"
                    ></ElOption>
                  </ElSelect>
                  <span v-else>{{ scope.row.required ? '是' : '否' }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="操作" width="150" fixed="right">
                <template #default="scope">
                  <span v-if="scope.row.isEdit">
                    <ElButton
                      type="primary"
                      @click="saveItem(scope.row)"
                      link
                      size="default"
                    >
                      保存
                    </ElButton>
                  </span>
                  <span v-else>
                    <ElButton
                      type="primary"
                      @click="editItem(scope.row)"
                      link
                      size="default"
                    >
                      编辑
                    </ElButton>
                  </span>
                  <ElButton
                    type="danger"
                    @click="deleteItem(scope.row)"
                    style="margin-left: 12px"
                    link
                    size="default"
                  >
                    删除
                  </ElButton>
                </template>
              </ElTableColumn>
            </ElTable>
          </template>
        </ElAutoResizer>
      </section>
      <div class="operation-area">
        <ElButton icon="CirclePlus" type="primary" size="default" @click="newTableItem">
          新增数据字典
        </ElButton>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

const activeTabs = [{ label: '项目信息字段', value: 'project' }]
type dataType = 'text' | 'enmu' | 'number' | 'date' | 'time'
type elementType =
  | 'ElInput'
  | 'ElSelect'
  | 'ElDatePicker'
  | 'ElTimePicker'
  | 'ElInputNumber'
type Unit =
  | 'm'
  | 'cm'
  | 'mm'
  | 'km'
  | 'g'
  | 'kg'
  | 't'
  | 'm2'
  | 'm3'
  | 'h'
  | 'min'
  | 's'
  | 'mPa'
  | '/'
type unitOption = {
  value: Unit
  label: string
}
type elementOption = {
  value: elementType
  label: string
}
const elementOptions = ref<Array<elementOption>>([
  {
    value: 'ElInput',
    label: '文本'
  },
  {
    value: 'ElSelect',
    label: '枚举'
  },
  {
    value: 'ElDatePicker',
    label: '日期'
  },
  {
    value: 'ElTimePicker',
    label: '时间'
  },
  {
    value: 'ElInputNumber',
    label: '数字'
  }
])
const unitOptions = ref<Array<unitOption>>([
  {
    value: 'm',
    label: 'm'
  },
  {
    value: 'cm',
    label: 'cm'
  },
  {
    value: 'mm',
    label: 'mm'
  },
  {
    value: 'km',
    label: 'km'
  },
  {
    value: 'g',
    label: 'g'
  },
  {
    value: 'kg',
    label: 'kg'
  },
  {
    value: 't',
    label: 't'
  },
  {
    value: 'm2',
    label: 'm2'
  },
  {
    value: 'm3',
    label: 'm3'
  },
  {
    value: 'h',
    label: 'h'
  },
  {
    value: 'min',
    label: 'min'
  },
  {
    value: 's',
    label: 's'
  },
  {
    value: 'mPa',
    label: 'mPa'
  },
  {
    value: '/',
    label: '/'
  }
])
type dataTypeOption = {
  value: dataType
  label: string
}
const dataTypeOptions = ref<Array<dataTypeOption>>([
  {
    value: 'text',
    label: '文本'
  },
  {
    value: 'enmu',
    label: '枚举'
  },
  {
    value: 'number',
    label: '数字'
  },
  {
    value: 'date',
    label: '日期'
  },
  {
    value: 'time',
    label: '时间'
  }
])
interface fieldsItem {
  fieldName: string
  dataType: dataType
  unit: string
  elementType: elementType
  required: boolean
  id?: string
  fieldValue?: string
}
const activeTab = ref<'project' | 'property' | 'standard' | 'meta'>('project')
interface tableDataItem extends fieldsItem {
  isEdit: boolean
}
const tableData = ref<tableDataItem[]>([])
const newTableItem = () => {
  tableData.value.push({
    fieldName: '',
    dataType: 'text',
    unit: '',
    elementType: 'ElInput',
    required: false,
    isEdit: true
  })
}
const editItem = (item: tableDataItem) => {
  item.isEdit = true
}
const saveItem = (item: tableDataItem) => {
  let method = item.id ? 'update' : 'create'
  const params = {
    fieldName: item.fieldName,
    dataType: item.dataType,
    unit: item.unit,
    elementType: item.elementType,
    required: item.required,
    fieldValue: item.fieldValue
  } as fieldsItem
  if (item.id) {
    params['id'] = item.id
  }
  loadTableData()
}

const deleteItem = (item: tableDataItem) => {
  const { id } = item
  if (id) {
    // TODO:删除
  }
  loadTableData()
}

const loadTableData = () => {}

watch(activeTab, () => {
  loadTableData()
})
</script>
<style lang="scss" scoped>
.fields-mgt {
  height: 100%;
  display: flex;

  .demo-tabs > .el-tabs__content {
    padding: 32px;
    color: #6b778c;
    font-size: 32px;
    font-weight: 600;
  }

  .el-tabs--right .el-tabs__content,
  .el-tabs--left .el-tabs__content {
    height: 100%;
  }

  .table-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;

    .operation-area {
      display: flex;
      justify-content: flex-start;
      margin-bottom: 10px;
      padding-top: 12px;
    }

    .table {
      height: calc(100% - 48px);
    }
  }
}
</style>
