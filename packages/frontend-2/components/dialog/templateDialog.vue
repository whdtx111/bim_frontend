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
          <span>{{ isCreate ? '新建模板表' : '编辑模板表' }}</span>
          <ElIcon class="cursor-pointer" @click="closeDialog">
            <Close/>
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
          <ElStep title="模板信息"/>
          <ElStep title="定义元数据"/>
          <ElStep v-if="hasModel" title="挂接模型构建"/>
          <ElStep title="选择属性关联"/>
        </ElSteps>
      </ElRow>
      <ElRow v-if="active === 0" class="px-24">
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
            <ElTreeSelect
              v-model="formValue.location"
              :data="select.locations"
              :props="{label : 'name'}"
              check-strictly
              node-key="id"
              placeholder="选择位置" clearable filterable></ElTreeSelect>
          </ElFormItem>
          <ElFormItem label="绑定WBS" prop="wbsGroup">
            <ElSelect v-model="formValue.wbsGroup" placeholder="选择WBS" clearable filterable>
              <ElOption v-for="item in select.wbsGroup" :key="item.label" :label="item.label" :value="item.value" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="权限设置" required>
            <ElRadioGroup v-model="formValue.setting">
              <ElRadio label="公开" value="public"/>
              <ElRadio label="私有" value="privite"/>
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

      <ElRow v-if="active === 1" class="table">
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
                 <Edit/>
               </ElIcon>
             </span>
            </template>
            <template #default="{row}">
              <div v-if="row.isEdit">
                <template v-if="row.value === 'template_publishDate'">
                  <ElDatePicker
                    :ref="setRef"
                    v-model="formValue[row.value]"
                    value-format="YYYY-MM-DD"
                    @blur="row.isEdit = false"
                  ></ElDatePicker>
                </template>
                <template v-else-if="row.value === 'useable'">
                  <ElSelect
                    :ref="setRef" v-model="formValue[row.value]" @blur="row.isEdit = false"
                  >
                    <ElOption
                      v-for="item in select.useable"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </ElSelect>
                </template>
                <ElInput :ref="setRef" v-model="formValue[row.value]" placeholder="输入元数据信息" clearable
                         @blur="row.isEdit = false" v-else/>
              </div>
              <div v-else class="edit-trigger" @click="row.isEdit = true">
                <span v-if="formValue[row.value]">{{ formValue[row.value] }}</span>
                <span v-else class="placeholder">请输入</span>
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
        <template v-if="hasModel">
          <TemplateModelEntityTree ref="templateModelEntityTreeRef"/>
        </template>
        <template v-else>
          <TemplateWbsPropertyRelated/>
        </template>
      </ElRow>
      <ElRow v-if="active ===3">
        <TemplateWbsPropertyRelated ref = "templateWbsPropertyRelated"/>
      </ElRow>
      <template #footer>
        <div class="float-right">
          <ElButton size="default" @click="closeDialog">取消</ElButton>
          <template v-if="isCreate">
            <ElButton v-if="hasModel ? active < 3 : active < 2" size="default" type="primary" @click="handleNext">
              下一步
            </ElButton>
            <ElButton v-else size="default" type="primary" @click="handleFinish">创建</ElButton>
          </template>
          <template v-else>
            <ElButton
              v-if="[1,3].includes(active)"
              size="default"
              type="primary"
              @click="handleSave(active)"
            >
              保存
            </ElButton>
          </template>
        </div>
      </template>
    </ElDialog>

  </ClientOnly>
</template>
<script setup lang="ts">
import {
  ElDatePicker,
  type FormRules,
  type ElTable
} from 'element-plus'
import {Edit} from '@element-plus/icons-vue'
import '~/assets/css/dialog/template.scss'

import {useActiveUser} from '~~/lib/auth/composables/activeUser'
import {emit, MessageType} from '~~/lib/common/helpers/emitter'
import {
  addTemplate,
  editTemplate
} from '~~/lib/auth/services/template'
import {useAppStore} from '~~/lib/core/helpers/pinia'
import {listToTree, listToTreeWith} from '~~/lib/core/helpers/tree'
import {FetchService} from "~/lib/server/fetch/service";

const store: any = useAppStore()
const route = useRoute()
const {activeUser} = useActiveUser()
const fetchService = new FetchService()

const props = withDefaults(
  defineProps<{
    templateVisible: boolean
  }>(),
  {templateVisible: false}
)

const emitter = defineEmits<{
  (e: 'update:templateVisible', val: boolean): void
  (e: 'add-item', val: any): void
}>()

const wbsContext = useWbsContext().value

const {$eventBus} = useNuxtApp()

const loading = ref<boolean>(false)


const active = ref<number>(0)

const formValue: any = reactive({
  name: '',
  location: '',
  wbsGroup: '',
  setting: 'privite',
  desc: '',
  modifyUser: ''
})

const rules = ref<FormRules<typeof formValue>>({
  name: [{required: true, trigger: 'change', message: '必填'}],
  location: [{required: true, trigger: 'change', message: '必填'}],
  wbsGroup: [{required: true, trigger: 'change', message: '必填'}],
  modifyUser: [{required: true, trigger: 'change', message: '必填'}]
})

const select: any = ref({
  useable: [
    {value: '是', label: '是'},
    {value: '否', label: '否'}
  ],
  locations: [],
  wbsGroup: []
})

//是否有模型

const hasModel = computed(() => {
  return !!store.modelInfo.previewUrl
})

//是否是新建
const isCreate = computed(() => {
  return store.templateSelect?.type !== 'template'
})

const getVisible = computed(() => props.templateVisible)

const dialogWidth = computed(() => {
  const stepWidthMap: any = {
    0: '680px',
    1: '960px',
    2: unref(hasModel) ? '960px' : '1200px',
    3: '1200px'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepWidthMap[active.value]
})


const formRef = ref()
const templateModelEntityTreeRef = ref()
const templateWbsPropertyRelated = ref()
const tableData: any = ref([])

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

const handleFinish = () => {
  emitter('update:templateVisible', false)
  handleSave(3)
}

const submitForm = async () => {
  //元数据就扔 template 里面好了~~~
  const {modifyUser, name,location,wbsGroup,desc} = unref(formValue)
  const detail: any = {desc}
  for (const one of originData) {
    detail[one.value] = formValue[one.value] ? formValue[one.value] : ''
  }
  const addOptions: any = {
    branchId: store.modelId,
    pid : location || store.templateSelect?.id || 0,
    type: 'template',
    detail: JSON.stringify(detail),
    name,
    wbsGroup,
    modifyUser
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const res: any = await addTemplate(addOptions)
  if (res.code === 200) {
    const id = res?.msg.split(':')[1].trim()
    store.templateId = id
    store.templateSelect = {
      ...store.templateSelect,
      id
    }
    active.value++
    await nextTick(async () => {
      await templateModelEntityTreeRef.value.getList()
    })
  }
}

emit.on(MessageType.SHOW_TEMPLATE_DIALOG, () => {
  active.value = 3
})

emit.on(MessageType.SHOW_TEMPLATE_DIALOG_0, () => {
  active.value = 0
})

emit.on(MessageType.SHOW_META_DIALOG, () => {
  active.value = 1
  // store.templateSelect 回写到 formValue 里面
  if (store.templateSelect?.detail) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const detailObj = JSON.parse(store.templateSelect.detail)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    for (const key of Object.keys(detailObj)) {
      formValue[key] = detailObj[key]
    }
  }
})

const handleNext = async () => {
  if (unref(active) === 0) {
    await formRef.value.validate((valid: any) => {
      if (valid) {
        active.value++
      }
    })
  } else if (unref(active) === 1) {
    await submitForm()
  } else {
    active.value++
  }
}

const handleSave = async (active : any) => {
  if (active === 1) {
    await handleEditMeta()
  }
  if(active === 3){
   const success : boolean = await templateWbsPropertyRelated.value.handleSavePropertyRelated()
    if(success){
        closeDialog()
    }
  }
}

const handleResetForm = () => {
  formRef.value?.resetFields()
}

const handleResetStep = () => {
  nextTick(()=>{
    active.value = 0
  })
}

const handleEditMeta = async () => {
  const {templateSelect: {id,modifyUser}, modelId: branchId} = store as any
  const descObj: any = {}
  for (const one of originData) {
    descObj[one.value] = formValue[one.value] ? formValue[one.value] : ''
  }
  const editOptions : any = {
    id,
    branchId,
    detail: JSON.stringify(descObj),
    type: 'template',
    modifyUser
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const {success} = await editTemplate(editOptions)
  if (success) {
    ElMessage({
      message: '操作成功',
      type: 'success'
    })
    closeDialog()
  }
}

// 关闭回调
const closeDialog = () => {
  emitter('update:templateVisible', false)
  loading.value = false
  handleResetForm()
  handleResetStep()
}
const handleDialogClose = () => {
  closeDialog()
  emit.emit(MessageType.REFRESH_TEMPLATE_TREE)
}

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => store.templateTreeList, () => {
  handleGetTemplateLocation()
})

const handleGetTemplateLocation = () => {
  const templateTreeList = store.templateTreeList
  const templateTreeListFolderOrder: any = templateTreeList.filter((item: any) => item.type === 'folder').sort((a: any, b: any) => a.ranknum - b.ranknum)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const locations: any = listToTree(templateTreeListFolderOrder)
  select.value = {
    ...unref(select),
    locations
  }
}

const getWbsTree = async () => {
  const wbsTree = await store.getAllElementWbsHandle()
  const wbs = listToTreeWith(wbsTree)
  select.value = {
    ...unref(select),
    wbs
  }
}

const getWbsGroup = async () => {
  const {success,data} = await fetchService.get('/sp/library/getAllWbsGroups.do') as any
  if(success) {
    select.value = {
      ...unref(select),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      wbsGroup : [...new Set((data ?? [])?.filter(Boolean))]?.map((wbsGroupName : any) => {
        return {
          value : wbsGroupName,
          label : wbsGroupName
        }
      })
    }
  }
}

onMounted(() => {
  tableData.value = originData
  getWbsTree()
  getWbsGroup()
})

const setRef = (el: any) => {
  if (el) {
    el.focus?.()
  }
}

defineExpose({
  closeDialog
})
</script>

<style lang='scss' scoped>

</style>
