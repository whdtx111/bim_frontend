<template>
  <div class="create-issue-container">
    <h2>创建新问题</h2>
    <ElForm :model="form" label-position="top" class="issue-form">
      <ElFormItem label="问题类型">
        <ElSelect v-model="form.type" placeholder="碰撞冲突" class="full-width">
          <ElOption label="碰撞冲突" value="collision"></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="问题状态" required>
        <ElSelect v-model="form.taskStatus" placeholder="" class="full-width">
          <ElOption label="待处理" value="待处理"></ElOption>
          <ElOption label="已处理" value="已处理"></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="问题描述" required>
        <ElInput
          v-model="form.detail"
          type="textarea"
          :rows="4"
          placeholder="输入描述"
          class="full-width"
        ></ElInput>
      </ElFormItem>
      <ElFormItem label="处理人">
        <ElInput v-model="form.modifyUser" placeholder="" class="full-width"></ElInput>
      </ElFormItem>
      <ElFormItem label="截止日期">
        <ElDatePicker
          v-model="form.deadLine"
          type="date"
          placeholder="选择日期"
          class="full-width"
        ></ElDatePicker>
      </ElFormItem>
      <ElFormItem>
        <div class="form-buttons">
          <ElButton @click="handleCancel">取消</ElButton>
          <ElButton v-if="!isAdd" type="danger" @click="handleDel">删除</ElButton>
          <ElButton v-if="isAdd" type="primary" @click="handleCreate">创建</ElButton>
          <ElButton v-else type="primary" @click="handleEdit">修改</ElButton>
        </div>
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { addIssue, editIssue, delIssue } from '~/lib/auth/services/issue'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
const { activeUser } = useActiveUser()

interface FormState {
  type: string
  taskStatus: string
  detail: string
  modifyUser: string
  deadLine: string
  targetId: string
  screenShot: string
}
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
import { da } from 'element-plus/es/locale'
const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()

const defualtForm: FormState = {
  type: '碰撞冲突',
  taskStatus: '待处理',
  detail: '',
  modifyUser: activeUser.value?.name || '',
  deadLine: '',
  targetId: '',
  screenShot: ''
}

const editData = ref()

const form = reactive<FormState>(defualtForm)

const props = defineProps<{
  onCancel: () => void
  onCreate: () => void
  targetId: string
  collisionId: string
  streamId: string
  commitId: string
  isAdd: boolean
  result: any
  screenShot: any
}>()

const handleCancel = () => {
  // 处理取消逻辑，可能需要清空表单或关闭当前视图
  console.log('取消创建')
  props.onCancel()
}
const handleEdit = async () => {
  const postForm = {
    id: editData.value.id,
    type: form.type,
    taskStatus: form.taskStatus,
    detail: form.detail,
    modifyUser: form.modifyUser,
    deadLine: form.deadLine,
    targetId: editData.value.targetId,
    collisionId: editData.value.collisionId,
    others: '{}',
    streamId: props.streamId,
    commitId: props.commitId
  }
  await editIssue(postForm)
  props.onCreate()
}

const handleCreate = () => {
  const formData = new FormData()
  formData.append('file', props.screenShot as string)
  formData.append('type', form.type)
  formData.append('detail', form.detail)
  formData.append('deadLine', form.deadLine)
  formData.append('targetId', props.result[0].id)
  formData.append('taskStatus', form.taskStatus)
  formData.append('modifyUser', form.modifyUser)
  formData.append(
    'collisionId',
    JSON.stringify(
      Array.from(props.result[1] as any[]).map((item: any) => {
        return item.id as string
      })
    )
  )
  formData.append('others', '{}')
  formData.append('streamId', props.streamId)
  formData.append('commitId', props.commitId)

  fetch('/wbe/sp/objects/task/addTask.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '问题创建成功'
      })
    } else {
      ElMessage({
        message: res.msg || '问题创建失败',
        type: 'warning'
      })
    }
  })
  //   await addIssue(postForm)
  // 这里添加创建逻辑
  props.onCreate()
}

const handleDel = async () => {
  // 这里添加删除逻辑
  await delIssue({ id: editData.value.id })
  props.onCreate()
}

const beOpen = (data: any) => {
  if (props.isAdd) {
    Object.assign(form, defualtForm)
  } else {
    Object.assign(form, data)
    editData.value = data
  }
}

defineExpose({
  beOpen
})
</script>

<style scoped>
.create-issue-container {
  padding: 15px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

h2 {
  margin-bottom: 15px;
  font-size: 18px;
  color: #303133;
}

.issue-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.full-width {
  width: 100%;
}

.form-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  padding-bottom: 4px;
}

:deep(.el-input__inner),
:deep(.el-textarea__inner) {
  border-radius: 4px;
}
</style>
