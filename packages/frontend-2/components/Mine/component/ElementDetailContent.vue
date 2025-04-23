<template>
  <section class="preview px-4 mt-4">
    <div class="preview-left">
      <PreviewImage v-if="row.previewImage" :preview-url="row.previewImage" />
      <ElImage
        v-else
        :src="row.previewImage"
        class="w-full h-full !flex justify-center"
      >
        <template #error>
          <img src="~~/assets/images/model-empty.png" alt="" class="h-[120px]" />
        </template>
      </ElImage>
    </div>
    <div class="preview-right">
      <div class="title">{{ previewTitle }}</div>
      <MineComponentElementDetailTags :tags="row.tags" />

      <div class="buttons">
        <!--        <ElButton
          type="primary"
          size="default"
          @click="handleViewElement"
          v-show="from === 'dataTemplate'"
        >
          替换构件
        </ElButton>-->
        <ElButton type="primary" size="default" @click="handleViewLod">
          替换LOD/LOI
        </ElButton>
        <ElButton type="primary" size="default" @click="handleViewModel">
          预览构件
        </ElButton>
      </div>
    </div>
  </section>
  <section class="form px-4 mt-4 flex flex-col mt-4 gap-3">
    <div class="flex items-center">
      <span class="w-[90px] inline-block flex-none">属性设置</span>
      <ElSelect
        v-model="row.propertyList"
        clearable
        size="default"
        class="flex-1"
        @change="handlePropertyListChange"
      >
        <ElOption
          v-for="{ value, label } in select.propertySetting"
          :key="value"
          :value="value"
        >
          {{ label }}
        </ElOption>
      </ElSelect>
    </div>
    <div class="flex items-center">
      <span class="w-[90px] inline-block flex-none mb-2">分类编码</span>
      <span>
        <ElTag
          v-for="item in row.codeNameParamsMapList"
          :key="item.name"
          effect="light"
          class="mr-2 mb-2"
          size="large"
        >
          {{ item.param }}
        </ElTag>
      </span>
    </div>
  </section>
  <section class="tab mt-4">
    <ElTabs v-model="tabs.active">
      <ElTabPane
        v-for="{ name, label } in tabs.list"
        :key="name"
        :name="name"
        :label="label"
      ></ElTabPane>
    </ElTabs>
    <template v-if="tabs.active === 'propertyParameter'">
      <div class="search px-4">
        <ElInput
          v-model="row.filterValue"
          size="default"
          placeholder="搜索"
          clearable
          :prefix-icon="Search"
          @input="handleDebounceSearch"
        />
      </div>
      <div
        v-show="!isEmpty(collapse.propertyList)"
        class="flex px-4 my-3 collapse-column"
      >
        <div class="!w-1/2 title">
          <span>属性名称</span>
        </div>
        <div class="!w-1/2 title">
          <span class="pl-3">属性值</span>
        </div>
      </div>
      <div class="collapse-group px-4">
        <template v-if="!isEmpty(collapse.propertyList)">
          <ElCollapse :key="row.propertyList" v-model="collapse.active">
            <ElCollapseItem
              v-for="(values, name) in collapse.propertyList"
              :key="name"
              :title="name"
              :name="name"
              class="mb-2"
            >
              <template #title>
                <span class="title">{{ name }}</span>
              </template>
              <div
                v-for="item in values"
                :key="item.name"
                class="flex"
                :class="{
                  'collapse-group-content-item': !!handleGetValue(name, item.name)
                }"
              >
                <!--                有值才展示属性-->
                <template v-if="handleGetValue(name, item.name)">
                  <div class="!w-1/2 pr-3">
                    <span class="truncate pr-1">{{ item.name }}</span>
                  </div>
                  <div class="!w-1/2 pl-3">
                    <span class="truncate pl-1">
                      {{ handleGetValue(name, item.name) }}
                    </span>
                  </div>
                </template>
              </div>
            </ElCollapseItem>
          </ElCollapse>
        </template>
        <template v-else>
          <ElEmpty>
            <template #image>
              <img src="~~/assets/images/template-empty.png" alt="" />
            </template>
          </ElEmpty>
        </template>
      </div>
    </template>
    <template v-else-if="tabs.active === 'file'">
      <div class="search px-4">
        <ElInput
          v-model="row.filterValue"
          size="default"
          placeholder="搜索"
          clearable
          :prefix-icon="Search"
          @input="handleDebounceSearch"
        />
      </div>
      <div v-if="collapse.fileList.length" class="flex px-4 my-3 table-column">
        <div class="!w-1/2 title">
          <span>文件名</span>
        </div>
        <div class="!w-1/5 title">
          <span>软件</span>
        </div>
        <div class="!w-1/6 title">
          <span>LOD</span>
        </div>
        <div class="title">
          <span>操作</span>
        </div>
      </div>
      <div class="column-group px-4">
        <template v-if="collapse.fileList.length">
          <div
            v-for="item in collapse.fileList"
            :key="item.id"
            class="column-group-item"
          >
            <div class="!w-1/2 title flex items-center">
              <svg class="icon pr-1" aria-hidden="true">
                <use :xlink:href="icons[getSuffixName(item.name)]"></use>
              </svg>
              <span class="truncate" :title="item.fileName">{{ item.name }}</span>
            </div>
            <div class="!w-1/5 pl-3 title">
              <span>{{ item.system }}</span>
            </div>
            <div class="!w-1/6 pl-3 title">
              <span>{{ item.lod }}</span>
            </div>
            <div class="pl-3 title">
              <!--            <ElButton type="text">查看</ElButton>-->
              <ElButton type="text" @click="downloadFile(item)">下载</ElButton>
            </div>
          </div>
        </template>
        <template v-else>
          <ElEmpty>
            <template #image>
              <img src="~~/assets/images/template-empty.png" alt="" />
            </template>
          </ElEmpty>
        </template>
      </div>
    </template>
  </section>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { cloneDeep, debounce, groupBy, head, isEmpty, pickBy } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const router = useRouter()

const fetchService = new FetchService()

const props = defineProps({
  row: {
    type: Object,
    default: () => {}
  },
  // assetLibrary | dataTemplate
  from: {
    type: String
  }
})
const emits = defineEmits(['view-element', 'view-lod'])

const baseGroup: any = [
  { name: '属性变体', type: '基本信息' },
  { name: '属性变体描述', type: '基本信息' },
  { name: 'LOI', type: '基本信息' },
  { name: '创建时间', type: '基本信息' },
  { name: '构件名称', type: '基本信息' }
]

const previewTitle = computed(() => {
  const { row } = unref(props)
  return `${row.name}`
})

watch(
  () => props.row.id,
  (id: string) => {
    if (id) {
      nextTick(() => {
        handleSetPropertySetting()
        handleSetFileList()
        handleGetPropertyList(id)
      })
    }
  },
  {
    immediate: true
  }
)

const tabs = ref({
  active: 'propertyParameter',
  list: [
    {
      name: 'propertyParameter',
      label: '属性参数'
    },
    {
      name: 'file',
      label: '文件'
    }
  ]
})

const collapse: any = ref({
  active: ['基本信息'],
  propertyList: {},
  propertyListClone: {},
  fileList: [],
  fileListClone: []
})

const icons: { [propName: string]: string } = {
  Excel: '#icon-file-xls',
  DWG: '#icon-file-dwg',
  PDF: '#icon-file-pdf',
  DOC: '#icon-file-doc',
  PPT: '#icon-file-ppt',
  Folder: '#icon-a-wenjianjia1',
  Rvt: '#icon-file-rvt',
  Ifc: '#icon-file-ifc',
  '3dm': '#icon-file-3dm'
}

const getFileIcon = (suffix = '') => {
  switch (suffix) {
    case 'xls':
    case 'xlsx':
      return 'Excel'
    case 'doc':
    case 'docx':
      return 'DOC'
    case 'ppt':
    case 'pptx':
      return 'PPT'
    case 'dwg':
      return 'DWG'
    case 'pdf':
      return 'PDF'
    case 'ifc':
      return 'Ifc'
    case 'rvt':
    case 'rfa':
      return 'Rvt'
    case '3dm':
      return '3dm'
    default:
      return 'Folder'
  }
}

const getSuffixName = (name: string) =>
  getFileIcon(name.match(/(?<=\.)([^.]*?)$/g)?.[0] || '')

const select: any = ref({
  propertySetting: []
})

const handleDebounceSearch = async () => {
  const { filterValue } = unref(props.row)
  const { active } = unref(tabs)
  const { propertyListClone, fileListClone } = unref(collapse)
  if (active === 'file') {
    collapse.value = {
      ...unref(collapse),
      fileList: cloneDeep(fileListClone).filter((item: any) =>
        item.name.includes(filterValue)
      )
    }
  }
  if (active === 'propertyParameter') {
    const propertyList = pickBy(cloneDeep(propertyListClone), (pickValues) => {
      return pickValues.some((pickValue: any) => pickValue.name.includes(filterValue))
    })
    collapse.value = {
      ...unref(collapse),
      active: [head(Object.keys(propertyList))],
      propertyList
    }
  }
}

const handleViewElement = () => {
  emits('view-element')
}
const handleViewLod = () => {
  emits('view-lod')
}

const handleViewModel = () => {
  const {
    row: { streamId, branchId }
  } = props
  if (branchId) {
    router.push(`/dacp/${streamId}/models/${branchId}`)
  } else {
    ElMessage.warning('未同步过模型,请先去插件端完成同步再进行预览')
  }
}

const handleSetPropertySetting = () => {
  const { propertyMgt, loiNow } = unref(props.row) as any

  const propertySetting = propertyMgt
    .map((item: any) => item['基本信息_属性变体'])
    .map((tag: string) => {
      return {
        label: tag,
        value: tag
      }
    })
  const [{ 基本信息_属性变体 }] = loiNow
    ? propertyMgt.filter((item: any) => item['基本信息_LOI'] === loiNow)
    : propertyMgt

  select.value = {
    ...unref(select),
    propertySetting
  }
  props.row.propertyList = 基本信息_属性变体
}

const handleSetFileList = () => {
  const { files: fileList } = unref(props.row) as any
  collapse.value = {
    ...unref(collapse),
    fileList,
    fileListClone: cloneDeep(fileList)
  }
}

const handlePropertyListChange = () => {}

const downloadFile = (item:any) => {
  const link = document.createElement('a');
  link.href = item.fileUrl;
  link.download = item.name;  // 指定下载文件名
  link.click();
 /* // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const origin = new URL(item.fileUrl).origin
  const url = item.fileUrl.replace(origin,location.origin)
  location.href = url*/
}

const handleGetValue = (type: string, name: string) => {
  const { propertyMgt, propertyList } = unref(props.row)
  const findItem = propertyMgt.find(
    (item: any) => item['基本信息_属性变体'] === propertyList
  )
  return findItem[`${type}_${name}`]
}
const handleGetPropertyList = async (id: string) => {
  const params = {
    pid: id
  }
  const { success, data } = (await fetchService.get(
    '/sp/elementLibrary/getProperties.do',
    params
  )) as any
  if (success) {
    const propertyList = groupBy([...baseGroup, ...data], 'type')
    collapse.value = {
      ...unref(collapse),
      propertyList,
      propertyListClone: cloneDeep(propertyList)
    }
  }
}
</script>

<style lang="scss">
.tab {
  .el-tabs__nav-scroll {
    padding-left: 16px;
  }
}
</style>
<style scoped lang="scss">
.preview {
  display: flex;
  gap: 12px;
  &-left {
    width: 160px;
    height: 120px;
    border: 1px solid var(---9, rgba(234, 236, 240, 1));
    display: flex;
    justify-content: center;
    align-items: center;
  }
  &-right {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 12px;
    .title {
      color: rgba(0, 0, 0, 1);
      font-weight: 600;
    }
  }
}
.tab {
  .collapse-column,
  .table-column {
    display: flex;
    .title {
      font-size: 14px;
      color: rgba(0, 0, 0, 1);
      font-weight: 600;
      padding-left: 12px;
    }
  }
  .collapse-group {
    :deep .el-collapse {
      &-item {
        &__header {
          background-color: transparent !important;
          height: 36px;
          .title {
            padding: 0 12px;
            font-size: 14px;
            font-weight: 500;
          }
          .el-collapse-item__arrow {
            margin-right: 12px;
          }
        }
        &__wrap {
          background-color: transparent !important;
          border-radius: var(--el-border-radius-base);
        }
        &__content {
          padding-bottom: 0;
        }
        border-radius: var(--el-border-radius-base);
        background-color: var(---10, rgba(242, 244, 247, 1));
      }
    }
    &-content-item {
      border-bottom: 1px solid var(---8, rgba(208, 213, 221, 1));
      padding: 4px 0;
      margin: 0 12px;
      &:last-child {
        border-bottom: none;
      }
    }
  }
  .column-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    &-item {
      border-radius: var(--el-border-radius-base);
      background-color: var(---10, rgba(242, 244, 247, 1));
      display: flex;
      padding: 4px 0;
      .title {
        font-size: 12px;
        color: rgba(0, 0, 0, 1);
        padding-left: 12px;
        height: 24px;
        line-height: 24px;
        .icon {
          font-size: 20px;
          width: 20px;
        }
        .truncate {
          width: calc(100% - 20px);
        }
        .el-button--small {
          padding: 5px 0;
        }
        .el-button + .el-button {
          margin-left: 8px;
        }
      }
    }
  }
}
</style>
