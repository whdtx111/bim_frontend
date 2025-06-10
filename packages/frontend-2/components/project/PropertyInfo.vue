<template>
  <client-only>
    <el-dialog
      v-model="dialog.visible"
      class="property-info dialog"
      title="编辑项目属性"
      width="1000px"
      append-to-body
      align-center
      draggable
      @close="handleClose"
    >
      <div class="w-full py-1 px-3 tip base-info absolute left-0 top-0">
        <span class="text pl-2">基本信息</span>
      </div>
      <el-form
        ref="formRef"
        :model="form"
        class="mt-9 px-4 w-full"
        label-position="left"
        size="default"
        :rules="rules"
      >
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item
              label="项目名称"
              prop="projectName"
              label-position="right"
              class="project-name"
            >
              <el-input
                v-model="form.projectName"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目编号" prop="projectCode">
              <el-input
                v-model="form.projectCode"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item label="项目类型" prop="projectType">
              <el-input
                v-model="form.projectType"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目性质" prop="projectNature">
              <el-input
                v-model="form.projectNature"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item label="项目地址" prop="projectAddress">
              <el-input
                v-model="form.projectAddress"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="建设单位" prop="projectUnit">
              <el-input
                v-model="form.projectUnit"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item label="设计单位" prop="projectDesignUnit">
              <el-input
                v-model="form.projectDesignUnit"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="施工单位" prop="projectConstructUnit">
              <el-input
                v-model="form.projectConstructUnit"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item label="工程规模" prop="projectScale">
              <el-input
                v-model="form.projectScale"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工程范围" prop="projectScope">
              <el-input
                v-model="form.projectScope"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item label="功能定位" prop="projectFunctionPosition">
              <el-input
                v-model="form.projectFunctionPosition"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工程内容" prop="projectContent">
              <el-input
                v-model="form.projectContent"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item
              label="设计（施工）标段划分"
              prop="projectDivider"
              label-width="154px"
            >
              <el-input
                v-model="form.projectDivider"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="道路等级" prop="projectRoadLevel">
              <el-select
                v-model="form.projectRoadLevel"
                placeholder="请选择"
                clearable
                filterable
              >
                <el-option
                  v-for="{ label, value } in select.projectRoadLevel"
                  :key="value"
                  :value="value"
                  :label="label"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="64">
          <el-col :span="12">
            <el-form-item
              label="工程投资及资金来源"
              prop="projectMoneyResource"
              label-width="154px"
            >
              <el-input
                v-model="form.projectMoneyResource"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设计工期" prop="projectDesignPlan">
              <el-input
                v-model="form.projectDesignPlan"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="w-full py-1 px-3 tip absolute left-0">
          <span class="text pl-2">位置信息</span>
        </div>
        <el-row :gutter="64" class="mt-12">
          <el-col :span="12">
            <el-form-item label="起始地名" prop="startPlaceName">
              <el-input
                v-model="form.startPlaceName"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="终点地名" prop="endPlaceName">
              <el-input
                v-model="form.endPlaceName"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="起始桩号" prop="startPile">
              <el-input
                v-model="form.startPile"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="终点桩号" prop="endPile">
              <el-input
                v-model="form.endPile"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="w-full py-1 px-3 tip absolute left-0">
          <span class="text pl-2">自定义字段</span>
        </div>
        <el-row :gutter="64" class="mt-12">
          <el-col :span="12" v-for="field in customFields">
            <el-form-item :label="field.name" :prop="`customFields.${field.fieldCode}`">
              <CustomFieldForm :field="field" :form="form"></CustomFieldForm>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div>
          <el-button size="default" @click="handleClose">取消</el-button>
          <el-button size="default" type="primary" @click="handleSubmit(formRef)">
            创建
          </el-button>
        </div>
      </template>
    </el-dialog>
  </client-only>
</template>

<script lang="ts" setup>
import type { FormInstance } from 'element-plus'
import type {
  CustomField,
  FieldType
} from '@/components/platformMgt/resourcePreset/type.d.ts'
import { getCustomFieldByTag } from '~~/lib/auth/services/fields'
const props: any = defineProps({
  form: {
    type: Object
  }
})

const customFields = ref<Array<CustomField>>([])

// const customFields = ref<Array<CustomField>>([
//   {
//     name: '自定义字段1',
//     unit: 'rmb',
//     dataType: 'ElInput',
//     required: 1,
//     id: '11',
//     value: '',
//     fieldCode: 'customField1'
//   },
//   {
//     name: '自定义字段2',
//     unit: 'kg',
//     dataType: 'ElInputNumber',
//     required: 1,
//     id: '12',
//     value: '',
//     fieldCode: 'customField2'
//   },
//   {
//     name: '自定义字段3',
//     unit: '',
//     dataType: 'ElSelect',
//     required: 1,
//     id: '13',
//     value: '1,2,3,4',
//     fieldCode: 'customField3'
//   },
//   {
//     name: '自定义字段4',
//     unit: '',
//     dataType: 'ElDatePicker',
//     required: 1,
//     id: '14',
//     value: '',
//     fieldCode: 'customField4'
//   },
//   {
//     name: '自定义字段5',
//     unit: '',
//     dataType: 'ElDateTimePicker',
//     required: 1,
//     id: '15',
//     value: '',
//     fieldCode: 'customField5'
//   },
//   {
//     name: '自定义字段6',
//     unit: '',
//     dataType: 'ElMultipleSelect',
//     required: 1,
//     id: '13',
//     value: '1,2,3,4',
//     fieldCode: 'customField6'
//   }
// ])

const emits = defineEmits(['save'])
const formRef = ref()

const dialog = ref({
  visible: false,
  row: null
})

const rules = ref({
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'change' }]
})

const select = ref({
  projectRoadLevel: [
    { value: '高速公路', label: '高速公路' },
    { value: '一级公路', label: '一级公路' },
    { value: '二级公路', label: '二级公路' },
    { value: '三级公路', label: '三级公路' },
    { value: '四级公路', label: '四级公路' }
  ]
})

const handleOpen = (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false,
    row: null
  }
}

const handleSubmit = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid: boolean) => {
    if (valid) {
      emits('save')
    } else {
    }
  })
}
const getCustomFields = async (tag: FieldType) => {
  const res = await getCustomFieldByTag(tag)
  customFields.value = res.map((item) => {
    return {
      ...item
    }
  })
}
onMounted(() => {
  getCustomFields('project')
})

defineExpose({
  handleOpen,
  handleClose
})
</script>

<style lang="scss">
.property-info {
  .el-dialog__body {
    padding-left: 0;
    padding-right: 0;
    padding-top: 0;
    .el-form-item {
      margin-bottom: 14px;
      &.project-name {
        .el-form-item__label {
          &:before {
            position: absolute;
            left: 24px;
          }
        }
      }
    }
  }
  .tip {
    background: rgba(242, 244, 247, 1);
    height: 32px;
    &.base-info {
      top: 50px;
    }
    .text {
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 400;
      line-height: 22px;
      color: rgba(71, 84, 103, 1);
    }
  }
}
</style>
