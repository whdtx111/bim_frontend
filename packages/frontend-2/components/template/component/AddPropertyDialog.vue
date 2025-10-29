<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      v-loading="dialog.loading"
      :title="props.id ? '编辑属性' : '添加属性'"
      class="dialog"
      width="410"
      destroy-on-close
    >
      <ElRow :gutter="32">
        <ElCol :span="30" class="form-container">
          <ElForm
            ref="formRef"
            :model="form"
            :rules="rules"
            size="default"
            label-width="120"
          >
            <ElFormItem label="属性名称" prop="name">
              <ElInput
                v-model="form.name"
                placeholder="输入一个名称"
                clearable
              ></ElInput>
            </ElFormItem>
            <ElFormItem label="单位" prop="units">
              <ElSelect
                v-model="form.units"
                placeholder="选择一个单位"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.units"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="描述" prop="detail">
              <ElInput
                v-model="form.detail"
                placeholder="添加一个描述"
                clearable
              ></ElInput>
            </ElFormItem>
            <ElFormItem label="数据类型" prop="dataType">
              <ElSelect
                v-model="form.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
                @change="handleAddEnValues('dataType')"
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="专业分类" prop="type">
              <ElSelect
                v-model="form.type"
                placeholder="选择专业分类"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.type"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="参数类型" prop="parameterType">
              <ElSelect
                v-model="form.parameterType"
                placeholder="选择参数类型"
                clearable
                filterable
                :disabled="parameterTypeDisable"
              >
                <ElOption
                  v-for="{ value, label } in select.parameterType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="LOD" prop="lod">
              <ElSelect v-model="form.lod" placeholder="选择LOD" clearable filterable>
                <ElOption
                  v-for="{ value, label } in select.lod"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="业务参数组" prop="parameters">
              <ElSelect
                v-model="form.parameters"
                placeholder="选择业务参数组"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.parameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="Revit参数组" prop="revitParameters">
              <ElSelect
                v-model="form.revitParameters"
                placeholder="选择业务参数组"
                clearable
                filterable
                @change="handleAddEnValues('revitParameters')"
              >
                <ElOption
                  v-for="{ value, label } in select.revitParameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </ElCol>
      </ElRow>
      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" @click="handleClose">取消</ElButton>
          <ElButton size="default" type="primary" @click="handleConfirm">
            {{ props.id ? '更新' : '创建' }}
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { Search } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { getPropertyDetail } from '~~/lib/auth/services/property'
const props = defineProps<{
  id?: string
  source?: string
  parameterTypeEnable?: boolean
}>()

// watch(
//   () => dialog.value.visible,
//   async (val) => {
//     if (val && props.id) {
//       console.log(data)
//     }
//   },
//   {
//     deep: true
//   }
// )

const parameterTypeDisable = computed(() => {
  return Boolean(!props.parameterTypeEnable || props.id)
})

const emits = defineEmits(['success'])
const fetchService = new FetchService()

const { activeUser } = useActiveUser() as any
const appStore = useAppStore()
const wbsContext = useWbsContext().value

const select: any = computed(() => {
  return {
    ...appStore.dictSelect
  }
})
const formRef = ref()
const dialog = ref({
  visible: false,
  loading: false
})

const form: any = ref({
  name: '',
  units: '',
  detail: '',
  dataType: '',
  dataTypeEn: '',
  type: '',
  parameterType: '',
  parameterTypeDisabled: !props.parameterTypeEnable,
  lod: '',
  parameters: '',
  revitParameters: '',
  revitParametersEn: '',
  groupSearch: ''
})
const rules = ref({
  name: [{ required: true, message: '输入一个名称', trigger: 'change' }],
  units: [{ required: true, message: '选择一个单位', trigger: 'change' }],
  dataType: [{ required: true, message: '选择一个数据类型', trigger: 'change' }],
  parameters: [{ required: true, message: '选择一个业务参数组', trigger: 'change' }],
  revitParameters: [{ required: true, message: '选择一个参数组', trigger: 'change' }]
})

const checkbox: any = ref({
  checkAll: false,
  isIndeterminate: false,
  checked: [],
  list: [],
  listClone: []
})

const handleAddEnValues = (field: string) => {
  const { dictSelectMap, dictSelect } = appStore as any
  if (dictSelectMap[field] !== field) {
    const valueEn = dictSelect[field].find(
      (item: any) => item.value === unref(form)[field]
    )?.valueEn
    form.value[dictSelectMap[field]] = valueEn
  }
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

watch(
  () => dialog.value.visible,
  () => {
    handleResetForm()
  }
)
const handleOpen = async () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  if (props.id) {
    const data = await getPropertyDetail(props.id)
    if (data) {
      for (const key in form.value) {
        if (data[key]) {
          form.value[key] = data[key]
        }
      }
    }
  }
}

const handleResetForm = () => {
  formRef.value?.resetFields()
}

const handleSetForm = () => {
  form.value = {
    ...unref(form),
    parameterType: parameterTypeDisable.value ? '系统专业参数' : '',
    parameterTypeDisabled: true
  }
}

const handleConfirm = async () => {
  await formRef.value.validate()
  const { templateId: tempId } = appStore
  const {
    wbsTreeCurrent: { wbsCode }
  } = wbsContext
  const modifyUser = unref(activeUser).name
  const params = {
    ...unref(form),
    modifyUser,
    tempId,
    wbsCode
  }
  if (props.id) {
    params.id = props.id
  }
  const { success, data: id } = props.id
    ? await fetchService.post('/sp/library/updateLibrary.do', params)
    : props.source === 'SMARTLINK'
    ? await fetchService.post('/sp/library/addStaticLibrary.do', params)
    : ((await fetchService.post('/sp/library/addLibrary.do', params)) as any)
  if (success) {
    ElMessage.success('操作成功')
    dialog.value = {
      ...unref(dialog),
      visible: false
    }
    emits('success', { ...unref(form), id })
    handleResetForm()
  }
}

defineExpose({
  handleOpen,
  handleSetForm
})
</script>

<style scoped lang="scss">
.form-container {
  .el-form {
    &-item {
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.category-map-container {
  border: 1px solid rgba(233, 233, 235, 1);
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  padding: 16px;
  position: relative;

  .head-title {
    //styleName: regular/base;
    font-family: Inter;
    font-size: 14px;
    font-weight: 400;
    line-height: 22px;
    color: rgba(0, 0, 0, 1);
  }

  .head-extra {
    position: absolute;
    top: 14px;
    right: 16px;
  }
}
</style>
