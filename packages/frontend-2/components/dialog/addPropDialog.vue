<template>
  <client-only>
    <el-dialog
      v-model="dialog.visible"
      v-loading="loading"
      class="page-dialog-add-prop dialog"
      title = "新增属性"
      width = "580px"
      append-to-body
      align-center
      draggable
      @close="handleClose"
    >
      <div class="w-full py-1 px-3 tip">
        <el-icon class="icon">
          <InfoFilled/>
        </el-icon>
        <span class="text pl-2">系统/专业属性为该层级下所有构件共有的属性以及相同的属性值</span>
      </div>
      <el-form
        ref="formRef"
        :model="form"
        class="mt-5 w-full px-3"
        label-width="auto"
        size="default"
        :rules="rules"
      >
        <el-row>
          <el-col :span = "21">
            <el-form-item label="系统专业参数" prop="libId">
              <el-select
                v-model="form.libId"
                placeholder="请选择系统专业参数"
                filterable
                clearable
                class="w-full"
                :disabled = "form.id"
                @change = "handleParameterChange"
              >
                <el-option v-show="select.libId.length" value="" disabled>
                  <div class="flex">
                    <div class="w-20 font-bold">名称</div>
                    <div class="w-20 font-bold">单位</div>
                    <div class="w-40 font-bold">类别</div>
                  </div>
                </el-option>
                <el-option
                  v-for="item in select.libId"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                  <div class="flex">
                    <div class="w-20 truncate">{{item.name}}</div>
                    <div class="w-20 truncate">{{item.units}}</div>
                    <div class="w-40 truncate">{{item.category}}</div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="属性值" prop="value">
              <el-input v-model = "form.value" placeholder="请输入属性值" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span = "3" class = "pl-4">
              <el-button type = "text" :disabled = "form.id" @click = "handleAddAttr">新增</el-button>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div>
          <el-button size="default" @click="handleClose">取消</el-button>
          <el-button size="default" type="primary" @click="handleSubmit(formRef)">创建</el-button>
        </div>
      </template>
    </el-dialog>
  </client-only>
  <TemplateComponentAddPropertyDialog ref="addPropertyDialogRef" @success = "handleSuccess"/>
</template>
<script setup lang="ts">
import type {FormInstance} from 'element-plus'
import {useAppStore} from '~~/lib/core/helpers/pinia'
import {FetchService} from "~/lib/server/fetch/service";
import {InfoFilled} from "@element-plus/icons-vue";
import {emit} from "~/lib/common/helpers/emitter";

const emits = defineEmits(['success'])
const appStore = useAppStore();
const wbsContext = useWbsContext().value;
const fetchService = new FetchService();

const formRef = ref();
const addPropertyDialogRef = ref()

const loading = ref<boolean>(false);

const dialog = ref({
  visible : false,
  row : null
})

const form = ref({
  name: '',
  value: '',
  unit : '',
  libId : '',
  category : '',
});

const rules = ref({
  libId: [
    {required: true, message: '请选择系统专业参数', trigger: 'change'}
  ],
  value: [
    {required: true, message: '请输入属性值', trigger: 'change'}
  ]
})

const select = ref({
  libId : []
})

const handleAddAttr = () => {
  addPropertyDialogRef.value.handleOpen()
  addPropertyDialogRef.value.handleSetForm()
}

const handleOpen = (row : any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
  }
  form.value = {
    ...unref(form),
    ...row
  }
  handleGetSystemProps()
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false,
    row : null
  }
  handleInitForm()
  handleResetForm()
}

const handleInitForm = () => {
  form.value = {
    name: '',
    value: '',
    unit : '',
    libId : '',
    category: ''
  }
}

const handleResetForm = () => {
  formRef.value.resetFields()
}

const handleSubmit = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid: boolean) => {
    if (valid) {
      const {wbsCode} = wbsContext.wbsTreeCurrent
      const params = {
        ...toRaw(form.value),
        wbsCode,
        tempId : appStore.templateId
      }
      const api = form.value.id ? '/sp/revit/updateLibparameters.do' : '/sp/revit/addLibparameters.do'
      const {success} = await fetchService.post(api,params) as any
      if(success) {
        ElMessage.success('保存成功')
        emits('success')
        //刷新总表
        emit.emit('template-change')
      }

    } else {
      console.log('error submit!')
    }
  })
}

const handleSuccess = async (row : any) => {
  const {id : libId,name,units : unit,category} = row
  await handleGetSystemProps()
  form.value = {
    ...unref(form),
    libId,
    name,
    unit,
    category
  }
}

const handleParameterChange = (libId : any) => {
  const {units : unit,name,category} = unref(select).libId.find((item:any) => item.id === libId) as any
  form.value = {
    ...unref(form),
    name,
    unit,
    libId,
    category
  }
}

const handleGetSystemProps = async () => {
  const {wbsCode}  = wbsContext.wbsTreeCurrent
  const tempId = appStore.templateId
  const params = {
    wbsCode,
    tempId
  }
  const {success,data} = await fetchService.get('/sp/library/getLibrarysParams.do',params) as any
  if(success){
    select.value = {
      ...unref(select),
      libId : data
    }
  }
}

onMounted(() => {

})

defineExpose({
  handleOpen,
  handleClose
})
</script>
<style lang = "scss">
.page-dialog-add-prop{
  .el-dialog__body{
    padding-left: 0;
    padding-right: 0;
    padding-top: 0;
  }
  .tip {
    background: rgba(242, 244, 247, 1);
    .icon {
      color: rgba(152, 162, 179, 1)
    }
    .text{
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 400;
      line-height: 22px;
      color: rgba(71, 84, 103, 1);
    }
  }
}
</style>
