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
}
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()

const defualtForm: FormState = {
  type: '碰撞冲突',
  taskStatus: '待处理',
  detail: '',
  modifyUser: activeUser.value?.name || '',
  deadLine: '',
  targetId: ''
}

const form = reactive<FormState>(defualtForm)

const props = defineProps<{
  onCancel: () => void
  onCreate: () => void
  targetId: string
  collisionId: string
  streamId: string
  commitId: string
  currentRow: object
  isAdd: boolean
}>()

const handleCancel = () => {
  // 处理取消逻辑，可能需要清空表单或关闭当前视图
  console.log('取消创建')
  props.onCancel()
}
const handleEdit = async () => {
  const postForm = {
    id: props.currentRow.id,
    type: form.type,
    taskStatus: form.taskStatus,
    detail: form.detail,
    modifyUser: form.modifyUser,
    deadLine: form.deadLine,
    targetId: props.currentRow.targetId,
    collisionId: props.currentRow.collisionId,
    others: {},
    streamId: props.streamId,
    commitId: props.commitId,
    title:
      props.currentRow.targetId + '和' + props.currentRow.collisionId + '的碰撞冲突'
  }
  await editIssue(postForm)
  props.onCreate()
}

const handleCreate = async () => {
  const postForm = {
    type: form.type,
    taskStatus: form.taskStatus,
    detail: form.detail,
    modifyUser: form.modifyUser,
    deadLine: form.deadLine,
    targetId: props.currentRow.targetId,
    collisionId: props.currentRow.collisionId,
    others: {},
    streamId: props.streamId,
    commitId: props.commitId,
    title:
      props.currentRow.targetId + '和' + props.currentRow.collisionId + '的碰撞冲突'
  }
  await addIssue(postForm)
  // 这里添加创建逻辑
  ElMessage.success('问题创建成功')
  props.onCreate()
}

const handleDel = async () => {
  // 这里添加删除逻辑
  await delIssue(props.currentRow.id)
  props.onCreate()
}

const beOpen = () => {
  if (props.isAdd) {
    Object.assign(form, defualtForm)
  } else {
    Object.assign(form, props.currentRow)
    console.log(form)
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
