<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-template dialog"
      :width="dialogWidth"
      @closed="handleDialogClose"
    >
      <template #header>
        <div
          class="page-dialog-template-title el-dialog__title flex flex-row flex-wrap justify-between items-center"
        >
          <span>{{isCreate ? '新建模板表' : '编辑模板表'}}</span>
          <ElIcon class="cursor-pointer" @click="closeDialog">
            <Close />
          </ElIcon>
        </div>
      </template>
      <ElRow class="step">
        <ElSteps
          v-if="isCreate"
          :active="active"
          class="page-dialog-template-step"
          finish-status="success"
        >
          <ElStep title="模板信息" />
          <ElStep title="定义元数据" />
          <ElStep title="挂接模型构建" />
          <ElStep title="选择属性关联" />
        </ElSteps>
      </ElRow>
      <ElRow v-if="active === 0" class = "px-24">
        <ElForm
          ref="formRef"
          :model="formValue"
          label-width="auto"
          :rules="rules"
          size="default"
          class="text-black flex flex-col justify-center w-full"
        >
          <ElFormItem label="模板名称" prop="name">
            <ElInput
              v-model="formValue.name"
              placeholder="请输入模板名称"
              clearable
            />
          </ElFormItem>
          <ElFormItem label="模板位置" prop="location">
            <ElSelect v-model="formValue.location" placeholder="选择位置" clearable filterable>
              <ElOption v-for="item in locations" :key="item.label" :label="item.label" :value="item.value" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="绑定WBS" prop="location" required>
            <ElSelect v-model="formValue.location" placeholder="选择WBS" clearable filterable>
              <ElOption v-for="item in locations" :key="item.label" :label="item.label" :value="item.value" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="权限设置" required>
            <ElRadioGroup v-model="formValue.setting">
              <ElRadio label="公开" value="public" />
              <ElRadio label="私有" value="privite" />
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="添加描述" prop="desc">
            <ElInput
              v-model="formValue.desc"
              type="textarea"
              placeholder="请输入描述内容"
              size="default"
              clearable
              rows="3"
            />
          </ElFormItem>
          <ElFormItem label="创建模板人" prop="modifyUser">
            <ElInput
              v-model="formValue.modifyUser"
              placeholder="输入创建人名称"
            />
          </ElFormItem>
        </ElForm>
      </ElRow>

      <ElRow v-if="active === 1"  class="table">
        <ElTable
          :data="tableData"
          :header-row-style="{ 'background-color': '#f5f7fa' }"
          max-height="400"
        >
          <ElTableColumn label="序号" width="60">
            <template #default="scope">
              <span>{{ scope.$index + 1 }}</span>
            </template>
          </ElTableColumn>
          <!--          <ElTableColumn prop="notion" label="模板元数据说明书" width="150">
                      <template #default="scope">
                        <span>{{ scope.row.notion }}</span>
                      </template>
                    </ElTableColumn>-->
          <ElTableColumn prop="name" label="元数据名称" width="160">
            <template #default="scope">
              <span>{{ scope.row.name }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="value" label="元数据信息" width="240">
            <template #header>
             <span class="flex items-center">
               <span>元数据信息</span>
               <ElIcon size="14" class="ml-1">
                 <Edit />
               </ElIcon>
             </span>
            </template>
            <template #default="{row}">
              <div v-if="row.isEdit">
                <ElInput :ref = "setRef" v-model="formValue[row.value]" placeholder="输入元数据信息" clearable @blur="row.isEdit = false" />
              </div>
              <div v-else class="edit-trigger" @click="row.isEdit = true">
                <span v-if = "formValue[row.value]">{{ formValue[row.value] }}</span>
                <span v-else class = "placeholder">请输入</span>
              </div>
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
          <!--         <ElTableColumn fixed="right" label="操作" width = "120">
                     <template #default = "scope">
                       <ElButton link size = "small" type="primary" @click = "handleEdit(scope)">编辑</ElButton>
                       <ElButton link size = "small" type="primary" @click = "handleDelete(scope)">删除</ElButton>
                     </template>
                   </ElTableColumn>-->
        </ElTable>
      </ElRow>

      <ElRow v-if="active === 2" class="flex flex-row flex-nowrap justify-between">
        <div class="left px-2 py-3 overflow-hidden" v-if = "false">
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
                <div class="w-[120px] truncate" :title="scope.data.wbsName">
                  {{ scope.data.wbsName }}
                </div>
              </template>
            </ElTree>
          </ElScrollbar>
        </div>
        <div class="right py-5 relative w-full" v-if = "false">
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
            <ElAutoResizer>
              <template #default="{ height }">
                <ElTable
                  :data="attribute"
                  empty-text="暂无数据，请导入字典属性"
                  :height="height"
                >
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
              </template>
            </ElAutoResizer>
          </div>
        </div>

        <TemplateModelEntityTree ref = "templateModelEntityTreeRef"/>
      </ElRow>
      <ElRow v-if = "active ===3">
          <PropertyRelated/>
      </ElRow>
      <template #footer>
        <div class="float-right">
          <ElButton  size="default" @click="handleDialogClose">取消</ElButton>
          <template v-if = "isCreate">
            <ElButton v-if="active < 3" size="default" type="primary" @click="handleNext">下一步</ElButton>
            <ElButton v-else size="default" type="primary" @click="handleFinish">创建</ElButton>
          </template>
          <template v-else>
            <ElButton
              v-if="active === 1"
              size="default"
              type="primary"
              @click="editMeta()"
            >
              保存
            </ElButton>
          </template>


          <!--          <ElButton v-if="active === 2" size="default" @click="handleFinish">
                      关闭
                    </ElButton>
                    <ElButton
                      v-if="active === 2"
                      size="default"
                      type="primary"
                      @click="handleFinish"
                    >
                      创建
                    </ElButton>-->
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
  type FormRules,
  type ElTable
} from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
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
import PropertyRelated from '~/components/template/PropertyRelated.vue'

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

const active = ref<number>(3)
const currentAttr = ref<any>({})
const formValue: any = reactive({
  name: '',
  location: '',
  setting: 'privite',
  desc: '',
  modifyUser: ''
})

const wbs = ref('')
//是否是新建
const isCreate = computed(() =>
  store.templateSelect.type !== 'template'
)

const options = [{ label: '长沙涌水闸WBS结构', value: '1' }]

const formRef = ref()
const tree = ref()
const templateModelEntityTreeRef = ref()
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
  name: [{ required: true, trigger: 'change', message: '必填' }],
  location: [{ required: true, trigger: 'change', message: '必填' }],
  modifyUser: [{ required: true, trigger: 'change', message: '必填' }]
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

const submitForm = async () => {
  //元数据就扔 template 里面好了~~~
  const desc : any = { desc: formValue.desc }
  for (const one of originData) {
    desc[one.value] = formValue[one.value] ? formValue[one.value] : ''
  }
  const {modifyUser,name} = unref(formValue)
  const addOptions : any = {
    branchId: route.params.modelId,
    pid: store.templateSelect ? store.templateSelect.id : 0,
    detail: JSON.stringify(desc),
    name,
    // detail: '',
    modifyUser,
    type: 'template'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const res : any = await addTemplate(addOptions)

  if (res.code === 200) {
    const addId = res?.msg.split(':')[1].trim()
    store.templateId = addId
    store.templateSelect = { id: addId }
    active.value++
    await nextTick(async () => {
      await templateModelEntityTreeRef.value.getList()
    })
  }
}

emit.on(MessageType.SHOW_TEMPLATE_DIALOG, () => {
  active.value = 2
})

emit.on(MessageType.SHOW_TEMPLATE_DIALOG_0, () => {
  active.value = 0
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

const handleNext = async () => {
  debugger;
  if (unref(active) === 0) {
    await formRef.value.validate((valid: any) => {
      if (valid) {
        active.value++
      }
    })
  }else if(unref(active) === 1){
    await submitForm()
  }
  else {
    active.value++
  }
}

const refreshAttList = async () => {
  const res = await getLibrarysByWbs({
    wbsCode: store.wbsCode,
    tempId: store.templateId
  })
  if (res.code === 200) {
    originAttribute = res.data.map((item: any) => {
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
    attribute.value = originAttribute
  }
}

emit.on(MessageType.REFRESH_ATTR, async () => {
  await refreshAttList()
  currentAttr.value = null
})

const handleAddItem = (props = []) => {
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
  store.templateSelect.detail = JSON.stringify(desc)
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
  closeDialog()
}

const getVisible = computed(() => props.templateVisible)

const dialogWidth = computed(()=>{
  let stepWidthMap : any = {
    0 : '680px',
    1 : '960px',
    2 : '960px',
    3 : '1200px'
  }
   return stepWidthMap[active.value]
})

watch(search, (newVal) => {
  if (newVal === '') {
    attribute.value = originAttribute
    return
  }
  const filter = originAttribute.filter((item: any) => {
    return item.name.includes(newVal)
  })
  attribute.value = filter
})

onMounted(() => {
  console.log('data:', data)
  tableData.value = originData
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
        break
      }
    }
  }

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
        break
      }
    }
  }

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
        break
      }
    }
  }

  res.push({ wbsName: '长沙涌北闸', id: 0, children: wbsLvOne })
  return res
}

const setRef = (el : any) => {
  if (el) {
    el.focus?.()
  }
}

const handleEdit = (scope) => {

}

const handleDelete = (scope) => {

}

defineExpose({
  closeDialog
})
</script>

<style lang='scss' scoped>

</style>
