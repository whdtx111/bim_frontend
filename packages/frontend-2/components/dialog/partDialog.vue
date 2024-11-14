<template>
  <client-only>
    <el-dialog
      v-model="getVisible"
      append-to-body
      align-center
      draggable
      @open="openDialog"
      @close="closeDialog"
      v-loading="loading"
      :show-close="false"
      class="page-dialog-part dialog"
    >
      <template #header>
        <div class="page-dialog-part-title">
          <span>新增部位</span>
          <el-icon class="float-right cursor-pointer" @click="closeDialog">
            <Close />
          </el-icon>
        </div>
      </template>
      <el-form
        :model="formValue"
        label-width="auto"
        :rules="rules"
        ref="form"
        size="default"
        class="text-black"
      >
        <el-form-item label="名称" prop="wbsName">
          <el-input v-model="formValue.wbsName" placeholder="输入名称" clearable />
        </el-form-item>
        <el-form-item label="编码" prop="wbsCode">
          <el-input v-model="formValue.wbsCode" placeholder="输入编码" clearable />
        </el-form-item>
        <el-form-item label="所属层级" prop="pid">
          <el-select v-model="formValue.pid" placeholder="选择层级" clearable>
            <el-option
              v-for="item in levels"
              :key="item.id"
              :label="item.wbsName"
              :value="item.pid"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="float-right">
        <el-button size="default" @click="closeDialog">取消</el-button>
        <el-button size="default" type="primary" @click="submitForm(form)">
          创建
        </el-button>
      </div>
    </el-dialog>
  </client-only>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { FetchService } from '~~/lib/server/fetch/service'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { useAppStore } from '~/lib/core/helpers/pinia'
import '~/assets/css/dialog/part.scss'

const props = withDefaults(
  defineProps<{
    partVisible: boolean
  }>(),
  { partVisible: false }
)

const emit = defineEmits<{
  (e: 'update:partVisible', val: boolean): void
  (e: 'add-item', val: any): void
}>()

const wbsContext = useWbsContext().value
const appStore = useAppStore()

const fetchService = new FetchService()
const { activeUser } = useActiveUser()
const { $eventBus } = useNuxtApp()

const loading = ref<boolean>(false)

const formValue = reactive({
  wbsName: '',
  wbsCode: '',
  pid: ''
})

const levels: any = ref([])

const form = ref()

const rules = ref<FormRules<typeof formValue>>({
  wbsName: [{ required: true, message: '必填', trigger: 'change' }],
  wbsCode: [{ required: true, message: '必填', trigger: 'change' }],
  pid: [{ required: true, message: '必填', trigger: 'change' }]
})

const submitForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    debugger
    const { wbsCode, wbsName, pid } = formValue
    const { wbsLv } = unref(levels).find((item: any) => item.pid === pid)
    const { data: commitId } = await appStore.getResourceId(appStore.modelId as string)
    const part = {
      wbsId: appStore.wbsGroup,
      streamId: appStore.projectId,
      commitId,
      branchId: appStore.modelId,
      tempId: appStore.templateId,
      wbsCode,
      wbsName,
      wbsLv: Number(wbsLv) + 1,
      modifyUser: activeUser.value.name
    }

    if (valid) {
      const { success } = (await fetchService.post(
        '/sp/backend/addWbs.do',
        part
      )) as any
      if (success) {
        ElMessage({
          type: 'success',
          message: '部位新增成功！'
        })
        ;($eventBus as any).emit('part-add', { part, index: formValue.pid })
        closeDialog()
      } else {
        console.log('error submit!')
        return false
      }
    }
  })
}

const openDialog = () => {
  levels.value = toRaw(wbsContext.wbsTree) || []
}

// 关闭回调
const closeDialog = () => {
  emit('update:partVisible', false)
  loading.value = false
  form.value.resetFields()
}

const getVisible = computed(() => props.partVisible)

onMounted(() => {})

defineExpose({
  closeDialog
})
</script>
