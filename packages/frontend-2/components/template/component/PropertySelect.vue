<template>
  <article class="property-select">
    <section>
      <div class="header flex justify-between p-4 pb-2">
        <div class="title">属性选择</div>
        <div class="title-append">
          <ElButton
            text
            type="primary"
            :icon="Plus"
            :disabled="tabs.active === 'modelProperty'"
            @click="handleAddAttr"
          >
            添加属性
          </ElButton>
        </div>
      </div>
    </section>
    <section class="tab relative">
      <ElTabs v-model="tabs.active" @tab-change="handleTabChange">
        <ElTabPane
          v-for="{ label, name } in tabs.list"
          :key="name"
          :name="name"
          :label="label"
        ></ElTabPane>
      </ElTabs>
      <ElInput
        v-model="tabs.search"
        placeholder="搜索名称"
        clearable
        :prefix-icon="Search"
        @input="debounceSearch"
        class="!absolute !w-[150px] right-4 top-2"
      ></ElInput>
    </section>
    <section>
      <ElForm :model="form" inline class="pl-4">
        <template v-if="tabs.active === 'modelProperty'">
          <ElFormItem label="类别">
            <ElSelect
              v-model="form.category"
              clearable
              filterable
              class="!w-[110px]"
              placeholder="请选择类别"
              @change="handleConditionChange"
            >
              <ElOption
                v-for="{ value, label } in select.category"
                :key="value"
                :value="value"
                :label="label"
              ></ElOption>
            </ElSelect>
          </ElFormItem>
        </template>
        <template v-if="tabs.active === 'userProperty'">
          <ElFormItem label="参数组">
            <ElSelect
              v-model="form.parameters"
              clearable
              filterable
              class="!w-[110px]"
              placeholder="请选择参数组"
              @change="handleConditionChange"
            >
              <ElOption
                v-for="{ value, label } in select.parameters"
                :key="value"
                :value="value"
                :label="label"
              ></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="属性集">
            <ElSelect
              v-model="form.tag"
              clearable
              filterable
              class="!w-[110px]"
              placeholder="请选择属性集"
              @change="handleConditionChange"
            >
              <ElOption
                v-for="{ value, label } in tag"
                :key="value"
                :value="value"
                :label="label"
              ></ElOption>
            </ElSelect>
          </ElFormItem>
        </template>
      </ElForm>
    </section>
    <section class="table w-full px-3">
      <div class="h-[330px] w-full">
        <ElAutoResizer>
          <template #default="{ height, width }">
            <ClientOnly>
              <ElTableV2
                :columns="table.columns"
                :data="table.data"
                :width="width"
                :height="height"
                :estimated-row-height="40"
                v-loading="props?.data.loading"
              />
            </ClientOnly>
          </template>
        </ElAutoResizer>
      </div>
    </section>
    <TemplateComponentAddPropertyDialog
      ref="addPropertyDialogRef"
      @success="handleSuccess"
    />
  </article>
</template>

<script setup lang="tsx">
import { Plus, Search, CirclePlus } from '@element-plus/icons-vue'
import { ElIcon } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { debounce } from 'lodash'

import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const emits = defineEmits(['tab-change', 'condition-change'])
const props: any = defineProps({
  data: {
    type: Object,
    default: () => {
      return {
        propertySelect: []
      }
    }
  }
})

const appStore = useAppStore()

const tag = ref([])

const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    category: props?.data.categoryList
  }
})

const addPropertyDialogRef = ref()

const debounceSearch = debounce(() => handleConditionChange(), 300)
const tabs = ref({
  active: 'modelProperty',
  list: [
    { name: 'modelProperty', label: '模型属性' },
    { name: 'userProperty', label: '用户属性' }
  ],
  search: ''
})
const form = ref({
  category: '',
  parameters: '',
  tag: ''
})

const table: any = ref({
  columns: [
    {
      key: 'operate',
      width: 40,
      dataKey: 'operate',
      cellRenderer: ({ rowData }: any) => {
        let { isRelated } = rowData
        const handleIconClick = () => {
          let { propertyRelated, modelPropertyList } = props.data
          if (unref(tabs).active === 'userProperty') {
            const names = [...new Set(modelPropertyList.map((item: any) => item.name))]
            if (names.includes(rowData.name)) {
              ElMessage.warning('模型属性列表已存在该名称')
              return
            }
          }
          if (!isRelated) {
            rowData.isRelated = true
            rowData.selectType =
              unref(tabs).active === 'modelProperty' ? 'modelProperty' : 'userProperty'
            propertyRelated.push(rowData)
          }
        }
        return (
          <div onClick={handleIconClick} class="text-lg plus">
            <ElIcon class={isRelated ? 'plus-related' : ''}>
              <CirclePlus />
            </ElIcon>
          </div>
        )
      }
    },
    {
      title: '属性名称',
      dataKey: 'name',
      key: 'name',
      width: 140,
      cellRenderer: ({ cellData: name }: any) => {
        return (
          <div class="truncate" title={name}>
            {name}
          </div>
        )
      }
    },
    { title: '单位', dataKey: 'units', key: 'units', width: 90 },
    {
      title: '类别',
      dataKey: 'category',
      key: 'category',
      width: 140,
      cellRenderer: ({ cellData: category }: any) => {
        return (
          <div class="truncate" title={category}>
            {category}
          </div>
        )
      }
    }
  ],
  data: [],
  loading: false
})

watch(
  () => props?.data?.propertySelect,
  (data) => {
    table.value = {
      ...unref(table),
      data
    }
  }
)

const handleGetTagList = async () => {
  const { success, data } = (await fetchService.get(
    '/sp/library/getAllLibraryTag.do',
    {}
  )) as any
  tag.value = data.map((item: any) => {
    return {
      value: item.tag,
      label: item.tag
    }
  })
}

const handleConditionChange = () => {
  let { search: name, active } = unref(tabs)
  emits('condition-change', {
    active,
    name,
    ...unref(form)
  })
}

const handleTabChange = () => {
  emits('tab-change', unref(tabs).active)
}

const handleAddAttr = () => {
  addPropertyDialogRef.value.handleOpen()
}

const handleSetTabActive = (active = 'modelProperty') => {
  tabs.value = {
    ...unref(tabs),
    active
  }
}

const handleSuccess = () => {
  handleTabChange()
}

onMounted(() => {
  handleGetTagList()
})

defineExpose({
  handleSetTabActive
})

onMounted(() => {})
</script>

<style scoped lang="scss">
.property-select {
  .header {
    .title {
      //styleName: regular/large;
      font-family: Inter;
      font-size: 18px;
      font-weight: 400;
      line-height: 26px;
      color: rgba(0, 0, 0, 1);
    }
  }

  :deep(.table) {
    .plus {
      cursor: pointer;
      color: rgba(64, 128, 255, 1);

      .plus-related {
        color: rgba(208, 213, 221, 1);
        cursor: not-allowed;
      }
    }
  }
}
</style>
