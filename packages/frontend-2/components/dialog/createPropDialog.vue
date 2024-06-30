<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-addProp"
      @open="openDialog"
      @close="closeDialog"
    >
      <template #header>
        <div class="flex flex-row justify-between items-center">
          <span class="h5 font-semibold">创建新属性</span>
          <ElIcon class="cursor-pointer" @click="closeDialog"><Close /></ElIcon>
        </div>
      </template>
      <ElForm
        ref="form"
        :model="formValue"
        class="mt-5 w-full px-5"
        label-width="auto"
        size="default"
        :rules="rules"
      >
        <ElRow :gutter="24">
          <ElCol :span="12">
            <ElFormItem label="属性名称" prop="name" required>
              <ElInput
                v-model="formValue.name"
                style="width: 100%"
                placeholder="输入名称"
              />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="版本" prop="version">
              <ElInput
                v-model="formValue.version"
                style="width: 100%"
                placeholder="输入版本"
              />
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="24">
          <ElCol :span="12">
            <ElFormItem label="属性描述" prop="desc" required>
              <ElInput
                v-model="formValue.desc"
                style="width: 100%"
                placeholder="添加一段描述"
              />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="参数组" prop="group" required>
              <ElSelect
                v-model="formValue.group"
                placeholder="选择一个参数"
                style="width: 100%"
              >
                <ElOption
                  v-for="item in paramsGroup"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="24">
          <ElCol :span="12">
            <ElFormItem label="单位" prop="unit" required>
              <ElSelect
                v-model="formValue.unit"
                placeholder="选择一个单位"
                style="width: 100%"
              >
                <ElOption
                  v-for="item in units"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="数据类型" prop="type" required>
              <ElSelect
                v-model="formValue.type"
                placeholder="选择一个数据类型"
                style="width: 100%"
              >
                <ElOption
                  v-for="item in type"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="24">
          <ElCol :span="12">
            <ElFormItem label="BIM软件数据" prop="bim" required>
              <ElSelect
                v-model="formValue.bim"
                placeholder="选择一个参数类型"
                style="width: 100%"
              >
                <ElOption
                  v-for="item in bims"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="参数类型" prop="param" required>
              <ElSelect
                v-model="formValue.param"
                placeholder="选择一个参数类型"
                style="width: 100%"
              >
                <ElOption
                  v-for="item in params"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </ElSelect>
            </ElFormItem>
          </ElCol>
        </ElRow>
      </ElForm>
      <template #footer>
        <div>
          <ElButton size="default" plain @click="closeDialog">取消</ElButton>
          <ElButton size="default" type="primary" @click="submitForm(form)">
            <span v-if="props.attr.id">保存</span>
            <span v-else>创建</span>
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import {
  units,
  type,
  params,
  paramsGroup,
  bims,
  RuleForm
} from '~/lib/common/helpers/dict'
import '~/assets/css/dialog/addProp.scss'
import { addLibrarysByWbs, updateLibrary } from '~~/lib/auth/services/template'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const props = withDefaults(
  defineProps<{
    createPropVisible: boolean
    attr: any
  }>(),
  { createPropVisible: false, attr: null }
)
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

const { activeUser } = useActiveUser()

const store = useAppStore()

const emitter = defineEmits<{
  (e: 'update:createPropVisible', val: boolean): void
}>()

const { $eventBus } = useNuxtApp()

const form = ref<FormInstance>()

const loading = ref<boolean>(false)

const formValue = ref<RuleForm>({
  name: '',
  version: '',
  desc: '',
  unit: '',
  type: '',
  bim: '',
  param: '',
  group: ''
})

const rules = reactive<FormRules<RuleForm>>({
  name: [{ required: true, message: '请输入属性名称', trigger: 'blur' }],
  desc: [{ required: true, message: '请输入描述内容', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'blur' }],
  type: [{ required: true, message: '请选择数据类型', trigger: 'blur' }],
  bim: [{ required: true, message: '请选择BIM软件数据类型', trigger: 'blur' }],
  param: [{ required: true, message: '请选择参数类型', trigger: 'blur' }],
  group: [{ required: true, message: '请选择一个参数', trigger: 'blur' }]
})

const openDialog = () => {
  if (props.attr) {
    formValue.value = {
      name: props.attr.name,
      version: props.attr.version,
      desc: props.attr.desc,
      unit: props.attr.unit,
      type: props.attr.dataType,
      bim: props.attr.bim,
      param: props.attr.parameterType,
      group: props.attr.parameters
    }
  } else {
    formValue.value = {
      name: '',
      version: '',
      desc: '',
      unit: '',
      type: '',
      bim: '',
      param: '',
      group: ''
    }
  }
}

// 关闭回调
const closeDialog = () => {
  emitter('update:createPropVisible', false)
  loading.value = false
  emit.emit(MessageType.REFRESH_ATTR)
}

const submitForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    if (valid) {
      const value = formValue.value
      if (props.attr.id) {
        //如果有 id 就是修改
        const editOption = {
          id: props.attr.id,
          name: value.name, //属性名称
          units: value.unit, //单位
          version: value.version, //版本
          parameterType: value.param, //参数类型
          dataType: value.type, //数据类型
          parameters: value.group, //参数组
          detail: value.desc, //属性描述
          modifyUser: activeUser.value.name,
          bimType: value.bim //BIM软件数据
        }
        await updateLibrary(editOption)
      } else {
        const addOption = {
          library: {
            name: value.name, //属性名称
            units: value.unit, //单位
            version: value.version, //版本
            parameterType: value.param, //参数类型
            dataType: value.type, //数据类型
            parameters: value.group, //参数组
            detail: value.desc, //属性描述
            modifyUser: activeUser.value.name,
            bimType: value.bim //BIM软件数据
          },
          wbsCode: store.wbsCode,
          tempId: store.templateId
        }
        await addLibrarysByWbs(addOption)
      }
    } else {
      console.log('error submit!')
    }
    closeDialog()
  })
}

const getVisible = computed(() => props.createPropVisible)

onMounted(() => {})

defineExpose({
  closeDialog
})
</script>
