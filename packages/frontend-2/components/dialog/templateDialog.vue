<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-template"
      @closed="handleDialogClose"
    >
      <template #header>
        <div
          class="page-dialog-template-title flex flex-row flex-wrap justify-between items-center"
        >
          <span>新建模板表</span>
          <ElIcon class="cursor-pointer" @click="closeDialog"><Close /></ElIcon>
        </div>
      </template>
      <ElSteps
        style="max-width: 600px"
        :active="active"
        align-center
        class="page-dialog-template-step"
        finish-status="success"
      >
        <ElStep title="模板信息" description="创建你的模板信息" />
        <ElStep title="定义元数据" description="创建你的模板元数据" />
        <ElStep title="搭建数据模板" description="开始搭建数据模板吧！" />
      </ElSteps>
      <ElForm
        v-if="active === 0"
        ref="form"
        :model="formValue"
        label-width="auto"
        :rules="rules"
        class="text-black flex flex-col justify-center mt-3 px-20"
      >
        <ElFormItem label="模板名称" prop="name" required>
          <ElInput
            v-model="formValue.name"
            size="default"
            placeholder="Enter"
            style="width: 300px"
          />
        </ElFormItem>
        <!-- <el-form-item label="模板位置" prop="location" required>
                    <el-select v-model="formValue.location" placeholder="Select" size="default" style="width: 300px;">
                        <el-option v-for="item in locations" :key="item.label" :label="item.label" :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item label="权限设置" required>
                    <el-radio-group v-model="formValue.setting">
                        <el-radio label="公开" value="public" />
                        <el-radio label="私有" value="privite" />
                    </el-radio-group>
                </el-form-item> -->
        <ElFormItem label="添加描述" prop="desc">
          <ElInput
            v-model="formValue.desc"
            type="textarea"
            placeholder="Enter"
            style="width: 300px"
          />
        </ElFormItem>
        <!-- <ElFormItem label="创建模板人" prop="creator" required>
          <ElInput
            v-model="formValue.modifyUser"
            size="default"
            placeholder="Enter"
            style="width: 300px"
          />
        </ElFormItem> -->
      </ElForm>
      <ElTable
        v-if="active === 1"
        :data="tableData"
        style="width: 100%"
        class="mt-3"
        :header-row-style="{ 'background-color': '#f5f7fa' }"
      >
        <ElTableColumn label="序号">
          <template #default="scope">
            <span>{{ scope.$index + 1 }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="notion" label="模板元数据说明书" width="150">
          <template #default="scope">
            <span>{{ scope.row.notion }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="name" label="元数据名称" width="160">
          <template #default="scope">
            <span>{{ scope.row.name }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="value" label="值" width="140">
          <template #default="scope">
            <ElInput v-model="formValue[scope.row.value]" placeholder="输入信息" />
          </template>
        </ElTableColumn>
        <ElTableColumn prop="range" label="值范围" width="120">
          <template #default="scope">
            <span>{{ scope.row.range }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="type" label="数据类型">
          <template #default="scope">
            <span>{{ scope.row.type }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="unit" label="计量单位">
          <template #default="scope">
            <span>{{ scope.row.unit }}</span>
          </template>
        </ElTableColumn>
      </ElTable>
      <div v-if="active === 2" class="flex flex-row flex-nowrap justify-between mt-2">
        <div class="left px-2 py-3 overflow-hidden">
          <div class="text-right">
            <ElSelect
              v-model="wbs"
              placeholder="选择WBS结构"
              size="default"
              style="width: 180px; font-size: 12px"
              filterable
              @change="handleWBSSelect"
            >
              <ElOption
                v-for="item in options"
                :key="item.label"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </div>
          <ElScrollbar>
            <ElTree
              ref="tree"
              :data="treeData"
              node-key="id"
              empty-text="请选择工程"
              :default-expanded-keys="[1, 5]"
              style="padding: 0 10px; max-height: calc(100% - 40px); margin-top: 5px"
              @node-click="handleWBSClick"
            >
              <template #default="scope">
                <div class="flex justify-between items-center">
                  <div class="w-[140px] truncate">
                    {{ scope.data.wbsName }}
                  </div>
                </div>
              </template>
            </ElTree>
          </ElScrollbar>
        </div>
        <div class="right py-5 relative w-full">
          <div class="px-3 flex flex-row justify-between">
            <div class="flex flex-row flex-nowrap items-center">
              <span class="text-black pr-3" style="font-size: 20px">属性选择</span>
              <ElInput
                v-model="search"
                placeholder="请输入属性名称"
                size="default"
                style="width: 180px"
              />
            </div>
            <div class="flex flex-row items-center">
              <span
                class="text-primary cursor-pointer pr-5"
                @click="handleCreateDialogShow"
              >
                + 新增属性
              </span>
              <ElButton
                type="primary"
                size="large"
                plain
                style="font-size: 16px"
                @click="handleDialog"
              >
                + 导入字典属性
              </ElButton>
            </div>
          </div>
          <div class="page-dialog-template-table">
            <ElTable :data="attribute" empty-text="暂无数据，请导入字典属性">
              <ElTableColumn label="序号">
                <template #default="scope">
                  <span>{{ scope.$index + 1 }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn prop="name" label="属性名称" />
              <ElTableColumn prop="version" label="版本" />
              <ElTableColumn prop="unit" label="单位" />
              <ElTableColumn prop="dataType" label="数据类型" />
              <ElTableColumn prop="parameterType" label="参数类型" />
              <ElTableColumn prop="parameters" label="参数组" />
              <ElTableColumn label="操作">
                <template #default="scope">
                  <span
                    class="cursor-pointer text-primary"
                    @click="handleEditAttr(scope.row)"
                  >
                    编辑
                  </span>
                  <span
                    class="cursor-pointer text-primary pl-2"
                    @click="handleDelAttr(scope.row.id)"
                  >
                    删除
                  </span>
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
          <div class="absolute bottom-3 right-3">
            <ElPagination
              v-model:current-page="currentPage"
              layout="prev, pager, next"
              :total="pageTotal"
              :page-size="8"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <div class="float-right pb-10">
          <ElButton v-if="active === 0" size="default" @click="closeDialog">
            取消
          </ElButton>
          <ElButton
            v-if="active === 1 && isCreate"
            size="default"
            @click="handlePrevious"
          >
            上一步
          </ElButton>
          <ElButton
            v-if="active === 0 && isCreate"
            size="default"
            type="primary"
            @click="handleNext"
          >
            下一步
          </ElButton>
          <ElButton
            v-if="active === 1 && isCreate"
            size="default"
            type="primary"
            @click="submitForm(form)"
          >
            下一步
          </ElButton>
          <ElButton
            v-if="active === 1 && !isCreate"
            size="default"
            type="primary"
            @click="editMeta()"
          >
            保存元数据
          </ElButton>
          <ElButton
            v-if="active === 2"
            size="default"
            type="primary"
            @click="handleFinish"
          >
            关闭
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
  <DialogAdddictDialog
    ref="addDictDialog"
    v-model:dictVisible="showAddDictDialog"
    @add-item="handleAddItem"
  />
  <DialogCreatePropDialog
    ref="createDictDialog"
    v-model:createPropVisible="showCreateDictDialog"
    :attr="currentAttr"
  />
</template>
<script setup lang="ts">
import {
  type FormInstance,
  type FormRules,
  type ElTable,
  messageTypes
} from 'element-plus'
import '~/assets/css/dialog/template.scss'
import { data, Tree } from '~/components/exchange/config'
import { list } from '~~/components/resolve/config.js'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { FetchService } from '~~/lib/server/fetch/service'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import {
  addTemplate,
  getLibrarysByWbs,
  deleteLibrary,
  editTemplate
} from '~~/lib/auth/services/template'
import { useAppStore } from '~~/lib/core/helpers/pinia'
const store = useAppStore()
const route = useRoute()
const { activeUser } = useActiveUser()
const fetchService = new FetchService()
const props = withDefaults(
  defineProps<{
    templateVisible: boolean
  }>(),
  { templateVisible: false }
)

const emitter = defineEmits<{
  (e: 'update:templateVisible', val: boolean): void
  (e: 'add-item', val: any): void
}>()

const wbsContext = useWbsContext().value

const { $eventBus } = useNuxtApp()

const loading = ref<boolean>(false)
const showAddDictDialog = ref<boolean>(false)
const showCreateDictDialog = ref<boolean>(false)

const active = ref<number>(0)
const currentAttr = ref<any>({})
const formValue = reactive({
  name: '',
  location: '',
  setting: 'privite',
  desc: '',
  creator: ''
})

const wbs = ref('')
//是否是新建
const isCreate = computed(() =>
  store.templateSelect.type === 'template' ? false : true
)

const options = [{ label: '长沙涌水闸WBS结构', value: '1' }]

const form = ref()
const tree = ref()
const addDictDialog = ref()
const createDictDialog = ref()
const locations = ref([
  { label: '构建分类编码表', value: '构建分类编码表' },
  { label: '清单编码', value: '清单编码' },
  { label: 'WBS编码', value: 'WBS编码' },
  { label: 'EBS编码', value: 'EBS编码' },
  { label: '图号编码', value: '图号编码' },
  { label: '工程量清单', value: '工程量清单' },
  { label: '工程量复核清单', value: '工程量复核清单' },
  { label: 'BOM-1', value: 'BOM-1' },
  { label: 'BOM-2', value: 'BOM-2' },
  { label: '计算模板-1', value: '计算模板-1' },
  { label: '计算模板-2', value: '计算模板-2' },
  { label: '主材清单', value: '主材清单' }
])

const tableData = ref<any>([])
const treeData = ref<any>([])
const attribute = ref<any>([])
const pageTotal = ref<number>(0)
const currentPage = ref<number>(1)
const pageSize = ref<number>(8)
const search = ref<string>('')

const originData = [
  {
    notion: '模板元数据',
    name: '模板名称',
    value: 'template_name',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '模板类型',
    value: 'template_type',
    range: '数据交换模板',
    type: '枚举',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '模板版本',
    value: 'template_version',
    range: 'V1-',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '批准单位',
    value: 'template_unit',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '发布时间',
    value: 'template_publishDate',
    range: '时间范围',
    type: '时间',
    unit: '年月日'
  },
  {
    notion: '模板元数据',
    name: '类别描述',
    value: 'type_desc',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '类型系统',
    value: 'type_system',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '类型',
    value: 'type',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '是否能使用',
    value: 'useable',
    range: '/',
    type: '枚举',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '模板提供者',
    value: 'template_provider',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '模板提供者联系方式',
    value: 'provider_contact',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: '模板管理者',
    value: 'template_manager',
    range: '/',
    type: '字符串',
    unit: '/'
  },
  {
    notion: '模板元数据',
    name: 'CN-IFC信息',
    value: 'cn-ifc_info',
    range: '/',
    type: '字符串',
    unit: '/'
  }
]

let originAttribute: any = []

const rules = ref<FormRules<typeof formValue>>({
  name: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value === '') {
          callback(new Error('请输入属性名称'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  location: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value === '') {
          callback(new Error('请选择模板位置'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  creator: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value === '') {
          callback(new Error('请输入模板创始人'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
})

const handleWBSClick = async (node: any) => {
  if (node && !node.children) {
    store.wbsCode = node.wbsCode
    await refreshAttList()
  } else {
    store.wbsCode = ''
  }
}

const handleEditAttr = (attr: any) => {
  currentAttr.value = attr
  showCreateDictDialog.value = true
}
const handleDelAttr = async (libId: string) => {
  await deleteLibrary({ libId })
  await refreshAttList()
}
const handleFinish = () => {
  emitter('update:templateVisible', false)
}

const submitForm = async (formEl: FormInstance | undefined) => {
  //元数据就扔 template 里面好了~~~
  const desc = { desc: formValue.desc }
  for (const one of originData) {
    desc[one.value] = formValue[one.value] ? formValue[one.value] : ''
  }
  const addOptions = {
    branchId: route.params.modelId,
    name: formValue.name,
    pid: store.templateSelect ? store.templateSelect.id : 0,
    detail: JSON.stringify(desc),
    // detail: '',
    modifyUser: activeUser.value.name,
    type: 'template'
  }
  const res = await addTemplate(addOptions)

  if (res.code === 200) {
    const addId = res.msg.split(':')[1].trim()
    store.templateId = addId
    active.value++
  }
}

emit.on(MessageType.SHOW_TEMPLATE_DIALOG, () => {
  active.value = 2
})

emit.on(MessageType.SHOW_META_DIALOG, () => {
  active.value = 1
  // store.templateSelect 回写到 formValue 里面
  if (store.templateSelect.detail && store.templateSelect.detail !== '') {
    const detailObj = JSON.parse(store.templateSelect.detail)
    for (const key of Object.keys(detailObj)) {
      formValue[key] = detailObj[key]
    }
  }
})

const handleNext = () => {
  if (formValue.name) {
    active.value++
  }
}
const handlePrevious = () => {
  active.value--
}

const refreshAttList = async () => {
  const res = await getLibrarysByWbs({
    wbsCode: store.wbsCode,
    tempId: store.templateId
  })
  if (res.code === 200) {
    attribute.value = res.data.map((item: any) => {
      return {
        id: item.id,
        name: item.name,
        version: item.version,
        unit: item.units,
        dataType: item.dataType,
        parameterType: item.parameterType,
        parameters: item.parameters,
        desc: item.detail,
        bim: item.bimType
      }
    })
  }
}

emit.on(MessageType.REFRESH_ATTR, async () => {
  await refreshAttList()
  currentAttr.value = null
})

const handleAddItem = (props = []) => {
  originAttribute = props || []
  attribute.value = originAttribute.slice(
    (currentPage.value - 1) * pageSize.value,
    currentPage.value * pageSize.value
  )
  pageTotal.value = originAttribute.length
}

const handleDialog = () => {
  showAddDictDialog.value = true
}

const handleCreateDialogShow = () => {
  if (store.wbsCode !== '' && store.templateId !== '') {
    showCreateDictDialog.value = true
  }
}

const editMeta = async () => {
  const desc = { desc: store.templateSelect.desc }
  for (const one of originData) {
    desc[one.value] = formValue[one.value] ? formValue[one.value] : ''
  }
  const editOptions = {
    id: store.templateSelect.id,
    branchId: route.params.modelId,
    name: store.templateSelect.name,
    pid: store.templateSelect.pid,
    detail: JSON.stringify(desc),
    modifyUser: activeUser.value.name,
    type: 'template'
  }
  const res = await editTemplate(editOptions)

  if (res.code === 200) {
    closeDialog()
  }
}

// 关闭回调
const closeDialog = () => {
  emitter('update:templateVisible', false)
  loading.value = false
}
const handleDialogClose = () => {
  active.value = 0
  emit.emit(MessageType.REFRESH_TEMPLATE_TREE)
}

const getVisible = computed(() => props.templateVisible)

watch(
  () => active.value,
  (newVal) => {
    if (newVal > 2) {
      active.value = 0
    }
  }
)

watch(currentPage, (newVal) => {
  attribute.value = originAttribute.slice(
    (newVal - 1) * pageSize.value,
    newVal * pageSize.value
  )
})

watch(search, (newVal) => {
  if (newVal === '') {
    attribute.value = originAttribute
    pageTotal.value = originAttribute.length
    return
  }
  const filter = originAttribute.filter((item: any) => {
    return item.name.includes(newVal)
  })
  attribute.value = filter
  pageTotal.value = filter.length
})

onMounted(() => {
  console.log('data:', data)
  tableData.value = originData
  pageTotal.value = originAttribute.length
  attribute.value = []
})

const handleWBSSelect = (val: any) => {
  fetchService.get('/sp/library/getAllWbs.do').then((res: any) => {
    if (res.code === 200) {
      treeData.value = extractData(res.data)
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务端错误，请联系网站管理员'
      })
    }
  })
}

//从那边抄过来的 处理 wbstree 的逻辑
const extractData = (data: any) => {
  const res: any = []
  let wbsLvOne = [],
    wbsLvTwo = [],
    wbsLvThree = [],
    wbsLvFour = []
  wbsLvOne = data.filter((item: any) => item.wbsLv === 1)
  wbsLvTwo = data.filter((item: any) => item.wbsLv === 2)
  wbsLvThree = data.filter((item: any) => item.wbsLv === 3)
  wbsLvFour = data.filter((item: any) => item.wbsLv === 4)

  let fourFlag = false

  for (let i = 0; i < wbsLvFour.length; ++i) {
    const four = wbsLvFour[i]
    for (let j = 0; j < wbsLvThree.length; ++j) {
      const three = wbsLvThree[j]
      if (four.wbsCode.includes(three.wbsCode)) {
        if (three.children) {
          wbsLvThree[j].children.push(four)
        } else {
          wbsLvThree[j].children = [four]
        }
        fourFlag = true
        break
      }
    }
    if (fourFlag) {
      fourFlag = false
      continue
    }
  }

  let threeFlag = false

  for (let i = 0; i < wbsLvThree.length; ++i) {
    const three = wbsLvThree[i]
    for (let j = 0; j < wbsLvTwo.length; ++j) {
      const two = wbsLvTwo[j]
      if (three.wbsCode.includes(two.wbsCode)) {
        if (two.children) {
          wbsLvTwo[j].children.push(three)
        } else {
          wbsLvTwo[j].children = [three]
        }
        threeFlag = true
        break
      }
    }
    if (threeFlag) {
      threeFlag = false
      continue
    }
  }

  let twoFlag = false

  for (let i = 0; i < wbsLvTwo.length; ++i) {
    const two = wbsLvTwo[i]
    for (let j = 0; j < wbsLvOne.length; ++j) {
      const one = wbsLvOne[j]
      if (two.wbsCode.includes(one.wbsCode)) {
        if (one.children) {
          wbsLvOne[j].children.push(two)
        } else {
          wbsLvOne[j].children = [two]
        }
        twoFlag = true
        break
      }
    }
    if (twoFlag) {
      twoFlag = false
      continue
    }
  }
  res.push({ wbsName: '长沙涌北闸', id: 0, children: wbsLvOne })
  return res
}

defineExpose({
  closeDialog
})
</script>
