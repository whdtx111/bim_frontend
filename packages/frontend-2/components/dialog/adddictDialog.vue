<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-templateDict"
      @open="openDialog"
      @close="closeDialog"
    >
      <template #header>
        <div class="page-dialog-templateDict-title">
          <span>从属性字典中添加属性</span>
          <ElIcon class="float-right cursor-pointer" @click="closeDialog">
            <Close />
          </ElIcon>
        </div>
      </template>
      <div class="page-dialog-templateDict-body">
        <div class="flex flex-row justify-between">
          <div>
            <span class="pr-2">选择一个分类</span>
            <ElSelect v-model="category" placeholder="Select" size="default">
              <ElOption
                v-for="item in paramsGroup"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </div>
          <div>
            <ElInput
              v-model="search"
              style="width: 350px"
              size="default"
              placeholder="搜索名称"
              :prefix-icon="Search"
            />
          </div>
        </div>
        <ElTable
          ref="multipleTableRef"
          :data="tableData"
          style="width: 100%; margin-top: 10px"
          height="300"
          empty-text="暂无数据"
          @selection-change="handleSelectionChange"
        >
          <ElTableColumn type="selection" width="55" />
          <ElTableColumn prop="name" label="属性名称" />
          <ElTableColumn prop="version" label="版本" />
          <ElTableColumn prop="units" label="单位" />
          <ElTableColumn prop="dataType" label="数据类型" />
          <ElTableColumn prop="parameterType" label="参数类型" />
          <ElTableColumn prop="parameters" label="参数组" />
        </ElTable>
      </div>
      <template #footer>
        <div>
          <ElButton size="default" plain @click="closeDialog">取消</ElButton>
          <ElButton size="default" type="primary" @click="handleAddItem">添加</ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules, ElTable } from 'element-plus'
import _ from 'lodash-es'
import { FetchService } from '~~/lib/server/fetch/service'
import '~/assets/css/dialog/template.scss'
import { paramsGroup } from '~/lib/common/helpers/dict'
import { addLibrarysByWbs } from '~~/lib/auth/services/template'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
const { activeUser } = useActiveUser()
const store = useAppStore()

const props = withDefaults(
  defineProps<{
    dictVisible: boolean
  }>(),
  { dictVisible: false }
)

const emitter = defineEmits<{
  (e: 'update:dictVisible', val: boolean): void
  (e: 'add-item', val: any): void
}>()

const fetchService = new FetchService()

const menuWbs = useWbsContext().value
console.log('menuWbs:', menuWbs)

const loading = ref<boolean>(false)
const dictVisible = ref<boolean>(false)
const category = ref<string>('')
const search = ref<string>('')
const multipleSelection = reactive<any>([])
const tableData = ref<any>([])

const multipleTableRef = ref()

const originAddAttr = [
  {
    name: '桩深度',
    category: '尺寸',
    version: 'V1.0',
    units: 'm',
    dataType: '数值',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: ''
  },
  {
    name: '半径',
    category: '尺寸',
    version: 'V1.0',
    units: 'm',
    dataType: '数值',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: 'A0403'
  },
  {
    name: '垂直角度',
    category: '尺寸',
    version: 'V1.0',
    units: '/',
    dataType: '数值',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: ''
  },
  {
    name: '面积',
    category: '尺寸',
    version: 'V1.0',
    units: '/',
    dataType: '枚举',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: ''
  },
  {
    name: '检测管布置',
    category: '尺寸',
    version: 'V1.0',
    units: '/',
    dataType: '文本',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: ''
  },
  {
    name: '体积',
    category: '尺寸',
    version: 'V1.0',
    units: 'm3',
    dataType: '数值',
    parameterType: '专业（系统）',
    parameters: '施工信息',
    class: '',
    ebs: ''
  },
  {
    name: '厚度',
    category: '尺寸',
    version: 'V1.0',
    units: 'm',
    dataType: '数值',
    parameterType: '专业（系统）',
    parameters: '产品-物理特征',
    class: '',
    ebs: ''
  },
  {
    name: '降噪',
    category: '声音',
    version: 'V1.0',
    units: 'Un',
    dataType: '数值',
    parameterType: '全局项目参数',
    parameters: '产品-物理特征',
    class: '',
    ebs: ''
  },
  {
    name: '颜色',
    category: '其他',
    version: 'V1.0',
    units: 'N/A',
    dataType: '文本',
    parameterType: '全局项目参数',
    parameters: '产品-物理特征',
    class: '',
    ebs: ''
  }
]

let originData = [];

// 关闭回调
const closeDialog = () => {
  emitter('update:dictVisible', false)
  loading.value = false
  emit.emit(MessageType.REFRESH_ATTR)
}

const handleSelectionChange = (val: any) => {
  multipleSelection.value = val
}

const handleAddItem = async () => {
  let columns = toRaw(multipleSelection.value).map((item: any) => toRaw(item))
  if (columns.length > 20) {
    columns = columns.slice(0, 20)
  }
  for (const col of columns) {
    //TODO 这里下面差两个参数
    const addOption = {
      library: {
        name: col.name, //属性名称
        units: col.units, //单位
        version: col.version, //版本
        parameterType: col.dataType, //参数类型
        dataType: col.dataType, //数据类型
        parameters: col.parameters, //参数组
        detail: '', //属性描述
        modifyUser: activeUser.value.name,
        bimType: '' //BIM软件数据
      },
      wbsCode: store.wbsCode,
      tempId: store.templateId
    }
    await addLibrarysByWbs(addOption)
  }
  //   emitter('add-item', columns)
  closeDialog()
}

watch(search, (newVal) => {
  tableData.value = originData.filter((item: any) => item.name.includes(newVal))
})

const init = () => {
  fetchService.get('/sp/library/getAllLibrary.do').then((res: any) => {
    console.log('library res:', res)
    if (res.code === 200) {
      originData = res.data;
      tableData.value = originData
    } else {
      ElMessage({
        type: 'warning',
        message: res.msg || '服务器异常，请联系网站管理员'
      })
    }
  })
}

const openDialog = () => {
  init();
}

const getVisible = computed(() => props.dictVisible)

onMounted(() => {
  tableData.value = [...originAddAttr]
  init();
})
</script>
