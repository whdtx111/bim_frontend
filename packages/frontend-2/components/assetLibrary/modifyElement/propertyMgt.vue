<template>
  <div class="property-mgt">
    <section>
      <ElTabs v-model="tabs.active" type="card">
        <ElTabPane
          v-for="{ name, label } in tabs.list"
          :key="name"
          :name="name"
          :label="label"
        ></ElTabPane>
      </ElTabs>
    </section>
    <section class="table">
      <ElTable :data="table.data">
        <ElTableColumn label="编号" type="index" width="80" />
        <ElTableColumn
          v-for="item in tableColumns[tabs.active]"
          :key="item.prop"
          :label="item.name"
          :prop="item.prop"
          :width="item.width || 'auto'"
        >
          <template #header="{ column }">
            <span>{{ column.label }}</span>
            <span
              v-if="['基本信息_属性变体', '基本信息_LOI'].includes(column.property)"
              class="text-red-500 pl-1"
            >
              *
            </span>
          </template>
          <template #default="scope">
            <template v-if="tabs.active === BASE_INFO_GROUP">
              <template v-if="SELECT_FIELD.includes(item.name)">
                <ElSelect
                  v-model="scope.row[item.prop]"
                  :placeholder="`请选择${item.name}`"
                  clearable
                >
                  <ElOption
                    v-for="{ value, label } in select.loi"
                    :key="value"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </template>
              <template v-else-if="INPUT_FIELD.includes(item.name)">
                <ElInput
                  v-model="scope.row[item.prop]"
                  :placeholder="`请输入${item.name}`"
                  clearable
                ></ElInput>
              </template>
              <template v-else>
                <span>{{ scope.row[item.prop] }}</span>
              </template>
            </template>
            <template v-else>
              <ElInput
                v-model="scope.row[item.prop]"
                :placeholder="`请输入${item.name}`"
                clearable
              ></ElInput>
            </template>
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="80">
          <template #default="scope">
            <ElButton
              type="danger"
              link
              :disabled="table.data.length === 1"
              @click="handleDelete(scope)"
            >
              删除
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </section>
    <section class="mt-4">
      <ElButton icon="plus" type="primary" size="default" @click="handleCreateProperty">
        创建属性集
      </ElButton>
      <ElButton size="default" @click="handlePropertyMgt">属性管理</ElButton>
    </section>
    <AssetLibraryModifyElementComponentsPropertyList
      ref="propertyListRef"
      :data="data"
      @success="handleSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, head, isEqual } from 'lodash-es'
import dayjs from 'dayjs'

import { FetchService } from '~/lib/server/fetch/service'
import { useDict } from '~/lib/common/helpers/dict'
import { createModelMutation } from '~/lib/projects/graphql/mutations'
import {
  convertThrowIntoFetchResult,
  getFirstErrorMessage
} from '~/lib/common/helpers/graphql'
import { ToastNotificationType } from '@speckle/ui-components'
import { useApolloClient } from '@vue/apollo-composable'

const fetchService = new FetchService()

const BASE_INFO_GROUP = '基本信息'
const SELECT_FIELD = ['LOI']
const INPUT_FIELD = ['属性变体', '属性变体描述']
const props: any = defineProps({
  data: {
    type: Object,
    default: () => {
      return {}
    }
  }
})
const baseGroup = [
  { name: '属性变体', type: '基本信息' },
  { name: '属性变体描述', type: '基本信息' },
  { name: 'LOI', type: '基本信息' },
  { name: '创建时间', type: '基本信息' },
  { name: '构件名称', type: '基本信息' }
]

const tabs: any = ref({
  active: '',
  list: [],
  data: cloneDeep(baseGroup)
})

const table: any = ref({
  data: [],
  columnGroup: {}
})

const select = ref({
  loi: useDict().loi
})

const tableColumns = computed(() => {
  const { columnGroup } = unref(table)
  const { active } = unref(tabs)
  if (active) {
    if (active !== BASE_INFO_GROUP) {
      //给非基础属性 页签加入 属性变体列名
      if (
        columnGroup[active].every(
          (groupColumns: any) => groupColumns.prop !== `${BASE_INFO_GROUP}_属性变体`
        )
      ) {
        columnGroup[active].unshift({
          name: `属性变体`,
          prop: `${BASE_INFO_GROUP}_属性变体`,
          type: active,
          width: '160'
        })
      }
    } else {
      const propertyVarItem = columnGroup[active].find(
        (item: any) => item.prop === `${BASE_INFO_GROUP}_属性变体`
      )
      propertyVarItem.width = '160'
    }
  }
  return columnGroup
})
watch(
  () => tabs.value.data,
  (data, old) => {
    if (!isEqual(data, old)) {
      handleRenderTabTable?.(data)
    }
  },
  {
    immediate: false
  }
)

const queryId = computed(() => {
  return useRoute().query.id
})

watch(
  () => props.data.active,
  (active) => {
    if (active === 1) {
      //第一步过后调此方法 主要给表格拿到 props.data.infoEncoding.form.name
      handleRenderTabTable(tabs.value.data)
    }
  }
)
const propertyListRef = ref()

const handleGetColumnGroupByData = (dataList: any) => {
  return dataList?.reduce((acc: any, cur: any) => {
    cur.prop = `${cur.type}_${cur.name}`
    if (cur.type in acc) {
      acc[cur.type].push(cur)
    } else {
      acc[cur.type] = [cur]
    }
    return acc
  }, {})
}

const handleGetTabByColumnGroup = (columnGroup: any) => {
  return Object.keys(columnGroup).map((name: string) => {
    return {
      name,
      label: name
    }
  })
}

const handleAddRowByColumnGroup = (columnGroup: any) => {
  let row: any = {}
  Object.keys(columnGroup).map((name: string) => {
    if (name === BASE_INFO_GROUP) {
      row = {
        [`${name}_属性变体`]: '变体1',
        [`${name}_创建时间`]: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
        [`${name}_构件名称`]: props.data.infoEncoding.form.name
      }
    }
    columnGroup[name].map((columnItem: any) => {
      if (!row.hasOwnProperty(`${name}_${columnItem.name}`)) {
        row[`${name}_${columnItem.name}`] = ''
      }
    })
  })
  return row
}

const handleRenderTabTable = (dataList: any) => {
  const { data } = unref(table)
  const columnGroup = handleGetColumnGroupByData(dataList)

  const list = handleGetTabByColumnGroup(columnGroup)
  if (!data.length) {
    const row = handleAddRowByColumnGroup(columnGroup)
    data.push(row)
  }

  const active = tabs.value.active || head(list)?.name
  tabs.value = {
    ...unref(tabs),
    active,
    list
  }
  table.value = {
    ...unref(table),
    columnGroup
  }
}

const handleCreateProperty = () => {
  const { data } = unref(table)
  const columnGroup = handleGetColumnGroupByData(unref(tabs).data)
  const row = handleAddRowByColumnGroup(columnGroup)
  data.push(row)
}

const handleDelete = ({ $index }) => {
  const { data } = unref(table)
  data.splice($index, 1)
}

const handlePropertyMgt = async () => {
  propertyListRef.value.handleOpen(tabs.value.data)
}

const handleGetList = async () => {
  const params = {
    pid: queryId.value || props.data.infoEncoding.form.id
  }
  const { success, data } = (await fetchService.get(
    '/sp/elementLibrary/getProperties.do',
    params
  )) as any
  if (success) {
    tabs.value = {
      ...unref(tabs),
      data: [...baseGroup, ...data]
    }
  }
}
const handleSuccess = async () => {
  await handleGetList()
  await handlePropertyMgt()
}

onMounted(() => {
  handleGetList()
})

defineExpose({
  table
})
</script>

<style scoped lang="scss">
.property-mgt {
  padding-top: 1px;
}
</style>
