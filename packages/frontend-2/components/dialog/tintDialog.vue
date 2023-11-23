<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="保存着色数据"
    width="350px"
    align-center
    @close="closeDialog"
    @open="getList"
    v-loading="loading"
  >
    <el-form ref="formRef" :model="formData" label-width="110px">
      <el-form-item
        label="保存着色名称："
        :rules="[
          {
            required: true,
            message: 'Please input email address',
            trigger: 'blur'
          }
        ]"
      >
        <el-input v-model="formData.name" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="submitForm(formRef)">确定</el-button>
      </div>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
import type { FormInstance } from 'element-plus'
import { setSnapshot } from '~~/lib/auth/services/model'
import { useQuery } from '@vue/apollo-composable'
import { profileEditDialogQuery } from '~~/lib/user/graphql/queries'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'

const route = useRoute()
const projectId = computed(() => route.params.id as string)

const {
  ui: { columnColor },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  { visible: false }
)

interface TFormData {
  name: string
}
const formRef = ref<FormInstance>()
let formData = ref({}) as Ref<TFormData>
let loading = ref(false)
const echartGroup = ref()

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
}>()

const { result } = useQuery(profileEditDialogQuery)
const user = computed(() => result.value?.activeUser)

const getVisible = computed(() => props.visible)

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
  loading.value = false
}

const setSnapshotDetail = async (formData: TFormData) => {
  const { name } = formData.value
  const colorArr = columnColor.value
  const list = resourceItems.value.map((x) => x.versionId as string)
  const snapshotList = []
  for (const key in colorArr) {
    snapshotList.push({
      objId: key,
      colorValue: colorArr[key]
    })
  }
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const temp = await setSnapshot({
      snapshotName: name,
      commitId: resouceID,
      streamId: projectId.value,
      userId: user.value.id,
      snapshotList
    })
  }
  if (!formEl) return
  formEl.value.resetFields()
}

const submitForm = async (formEl: FormInstance | undefined) => {
  const { name } = formData.value
  if (name) {
    loading.value = true
    setSnapshotDetail(formData)
    closeDialog()
  } else {
    ElMessage({
      message: '请输入保存着色名称',
      type: 'warning'
    })
  }
}
const getList = async () => {}

defineExpose({
  closeDialog
})
</script>

<style scoped>
@import '~~/assets/css/public.css';
.treeDialog {
  :deep() {
    .el-transfer-panel {
      width: 300px;
    }
  }
}
</style>
