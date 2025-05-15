<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="创建校验规则"
      class="dialog"
      width="400"
      destroy-on-close
      align-center
      :close-on-click-modal="false"
      draggable
      append-to-body
      @closed="handleClose"
    >
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        size="default"
        label-position="top"
      >
        <ElFormItem label="规则名称" prop="name">
          <ElInput
            v-model="form.name"
            placeholder="输入规则名称"
            clearable
            maxlength="50"
            show-word-limit
          ></ElInput>
        </ElFormItem>
        <ElFormItem label="项目" prop="streamIds">
          <ElSelect
            v-model="form.streamIds"
            placeholder="选择项目"
            clearable
            filterable
            multiple
          >
            <ElOption
              v-for="{ value, label } in select.project"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="创建人" prop="user">
          <ElInput
            v-model="form.user"
            placeholder="输入创建人名称"
            clearable
            maxlength="10"
            show-word-limit
          ></ElInput>
        </ElFormItem>
        <ElFormItem label="权限" prop="auth">
          <ElSelect v-model="form.auth" placeholder="选择权限" clearable filterable>
            <ElOption
              v-for="{ value, label } in select.EbsAuthList"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="描述" prop="description">
          <ElInput
            v-model="form.description"
            type="textarea"
            placeholder="请输入描述"
            clearable
            maxlength="100"
            show-word-limit
            :rows="4"
          ></ElInput>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" @click="handleClose">取消</ElButton>
          <ElButton
            size="default"
            type="primary"
            :loading="dialog.loading"
            @click="handleConfirm"
          >
            确定
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { ElOption, ElSelect } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'

import { cloneDeep } from 'lodash-es'

const fetchService = new FetchService()

const emits = defineEmits(['success'])

const router = useRouter()
const formRef = ref()
const formInit = {
  name: '',
  streamIds: [],
  user: '',
  auth: '',
  description: '',
  source: 'user'
}
const form = ref(cloneDeep(formInit))
const rules = ref({
  name: [{ required: true, message: '必填', trigger: 'change' }],
  auth: [{ required: true, message: '必填', trigger: 'change' }]
})

const select: any = ref({
  EbsAuthList: [],
  project: []
})

const dialog = ref({
  visible: false,
  loading: false,
  data: {}
})

const handleClose = () => {
  form.value = cloneDeep(formInit)
  formRef.value.resetFields()
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = (data: any) => {
  const {
    select: { EbsAuthList, project },
    ...rest
  } = data
  if (rest?.id) {
    form.value = {
      ...unref(form),
      ...rest
    }
  }
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  select.value = {
    ...unref(select),
    EbsAuthList,
    project
  }
}

const handleConfirm = async () => {
  await formRef.value.validate()
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id } = unref(form)
    const params = {
      ...unref(form)
    }
    const { success, data, msg } = (await fetchService.post(
      id
        ? '/sp/rulesLibrary/updateRulesLibrary.do'
        : '/sp/rulesLibrary/addRulesLibrary.do',
      params
    )) as any
    if (success) {
      ElMessage.success(id ? '修改成功' : '新增成功')
      if (id) {
        emits('success')
      } else {
        router.push(`/resourceSpace/ruleLibrary/modify/${data}?isEdit=1`)
      }
      handleClose()
    } else {
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

onMounted(() => {})

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
