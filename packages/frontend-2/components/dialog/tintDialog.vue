<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="保存模型快照数据"
    width="350px"
    align-center
    @close="closeDialog"
    @open="getList"
    v-loading="loading"
  >
    <el-form ref="formRef" :model="formData" label-width="110px">
      <el-form-item
        label="保存快照名称："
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
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { getSnapshot } from '~~/lib/auth/services/model'

const { instance } = useInjectedViewer()
const route = useRoute()
const projectId = computed(() => route.params.id as string)

const {
  ui: { columnColor, colorTableData },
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

// 提交后台
const setSnapshotDetail = async (formData: TFormData) => {
  const { name } = formData
  const getChangedColorObj = instance.selection.getChangedColorObj()
  
  const getResetObject = instance.selection.getResetObject()

  if (getChangedColorObj.length < 0 && getResetObject.length < 0) {
    ElMessage({
      message: '未检测模型更改数据，请更改再保存快照',
      type: 'warning'
    })
    return
  }
   const snapshotList = getChangedColorObj.map((item: any)=>{
    return {
      objectIds: [item.objectId],
      color: item.color,
      alpha: item.alpha
    }
   })

  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await setSnapshot({
      snapshotName: name,
      commitId: resouceID,
      streamId: projectId.value,
      userId: user?.value?.id,
      colorData: JSON.stringify(snapshotList),
      modelData: JSON.stringify(getResetObject)
    })
    if (res.code === 200) {
      ElMessage({
        message: '保存成功',
        type: 'success'
      })
      getList()
    } else {
      ElMessage({
        message: res.msg || '保存失败',
        type: 'warning'
      })
    }
  }
  if (!formRef) return
  formRef?.value?.resetFields()
}
// 提交保存快照
const submitForm = async (formEl: FormInstance | undefined) => {
  const { name } = formData.value
  if (name) {
    loading.value = true
    setSnapshotDetail({ name })
    closeDialog()
  } else {
    ElMessage({
      message: '请输入保存快照名称',
      type: 'warning'
    })
  }
}

// 更新快照列表
const getList = async () => {
  let list = [] as any
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await getSnapshot({ commitId: resouceID })
    list = [...list, ...res]
  }
  colorTableData.value = list
}

// 暴露方法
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
