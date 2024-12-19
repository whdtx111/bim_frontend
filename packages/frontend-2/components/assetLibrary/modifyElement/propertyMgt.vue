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
      <ElTable :data="table.dataGroup[tabs.active]">
        <ElTableColumn label="编号" type="index" width="80" />
        <ElTableColumn
          :label="item.name"
          :prop="item.name"
          v-for="item in table.columnGroup[tabs.active]"
          :key="item.name"
        >
          <template #default="scope">
            <template v-if="tabs.active === BASE_INFO_GROUP">
              <template v-if="SELECT_FIELD.includes(item.name)">
                <ElSelect
                  v-model="scope.row[item.name]"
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
                  v-model="scope.row[item.name]"
                  :placeholder="`请输入${item.name}`"
                  clearable
                ></ElInput>
              </template>
              <template v-else>
                <span>{{ scope.row[item.name] }}</span>
              </template>
            </template>
            <template v-else>
              <ElInput
                v-model="scope.row[item.name]"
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
              :disabled="
                tabs.active === BASE_INFO_GROUP &&
                table.dataGroup[tabs.active].length === 1
              "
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
      :data="data"
      ref="propertyListRef"
      @success="handleSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, head, isEqual } from 'lodash-es'
import dayjs from 'dayjs'

import { FetchService } from '~/lib/server/fetch/service'
import { useDict } from '~/lib/common/helpers/dict'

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
  dataGroup: {},
  columnGroup: {}
})

const select = ref({
  loi: useDict().loi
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

const handleRenderTabTable = (data: any) => {
  const { dataGroup } = unref(table)
  const columnGroup: any = data?.reduce((acc: any, cur: any) => {
    if (cur.type in acc) {
      acc[cur.type].push(cur)
    } else {
      acc[cur.type] = [cur]
    }
    return acc
  }, {})

  const list = Object.keys(columnGroup).map((name: string) => {
    if (!dataGroup.hasOwnProperty(name)) {
      if (name === BASE_INFO_GROUP) {
        const row = {
          属性变体: '变体1',
          创建时间: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
          构件名称: props.data.infoEncoding.form.name
        }
        columnGroup[name].map((columnItem: any) => {
          if (!row.hasOwnProperty(columnItem.name)) {
            row[columnItem.name] = ''
          }
        })
        dataGroup[name] = [row]
      } else {
        dataGroup[name] = []
      }
    }
    return {
      name,
      label: name
    }
  })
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
  const { active } = unref(tabs)
  const { columnGroup, dataGroup } = unref(table)
  let row = {}
  if (active === BASE_INFO_GROUP) {
    row = {
      属性变体: '变体1',
      创建时间: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
      构件名称: props.data.infoEncoding.form.name
    }
  }
  columnGroup[active].map((columnItem: any) => {
    if (!row.hasOwnProperty(columnItem.name)) {
      row[columnItem.name] = ''
    }
  })
  dataGroup[active].push(row)
}

const handleDelete = ({ $index }) => {
  const { active } = unref(tabs)
  const { dataGroup } = unref(table)
  dataGroup[active].splice($index, 1)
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
