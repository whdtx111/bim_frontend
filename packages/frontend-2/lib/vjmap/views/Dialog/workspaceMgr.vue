<template>
  <el-form ref="formRef" label-width="100px">
    <el-table
      ref="singleTableRef"
      :data="workspaces"
      highlight-current-row
      style="width: 100%"
      height="350px"
      stripe
      @current-change="handleCurrentChange"
    >
      <el-table-column type="index" width="50" />
      <el-table-column property="name" label="工作区名称" width="150" />
      <el-table-column property="alias" label="工作区别名" width="150" />
      <el-table-column property="workDir" label="工作区路径" width="150" />
      <el-table-column property="isPublic" label="是否公开" width="100" />
    </el-table>
    <el-form-item>
      <el-button type="success" @click="addWorkspace">新增工作区</el-button>
      <el-button type="primary" @click="modifyWorkspace">修改工作区</el-button>
      <el-button type="danger" @click="deleteWorkspace">删除工作区</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { toRaw, ref, onMounted } from 'vue'
import { ElMessage, ElTable } from 'element-plus'
import vjmap from 'vjmap'
import { useAppStore } from '#vjmap/store/app'
import { dialog } from '#vjmap/lib/dialog'
import workspaceForm from './workspaceForm.vue'
import { showConfirm, showError } from '#vjmap/utils/ui'
const app = useAppStore()
const currentRow = ref()
const singleTableRef = ref<InstanceType<typeof ElTable>>()
const workspaces = ref([])

const handleCurrentChange = (val: any | undefined) => {
  currentRow.value = val
}
const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '600px',
      title: '工作区管理(token需root权限)'
    }
  }
})

onMounted(async () => {
  await listWorkspace()
})

const listWorkspace = async () => {
  let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
  let res = (await svc.getWorkspaces()) || []
  // 把非公开的工作区过滤了。如果不是root权限的token去获取的话，非公开的工作区名称将返回空
  workspaces.value = res.filter((e: any) => e.name != '')
}

const addWorkspace = async () => {
  let data = await dialog({
    is: workspaceForm,
    showBtn: false,
    props: {
      isCreate: true
    }
  })
  if (data.cancel) return // 取消
  try {
    let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
    let res = await svc.workspaceCreate(data)
    await listWorkspace()
    ElMessage({
      type: 'success',
      message: '成功：' + JSON.stringify(res)
    })
  } catch (error) {
    showError('失败！', error)
  }
}

const modifyWorkspace = async () => {
  let row = currentRow?.value
  let data = await dialog({
    is: workspaceForm,
    showBtn: false,
    props: {
      isModify: true,
      ...row
    }
  })
  if (data.cancel) return // 取消
  try {
    let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
    let res = await svc.workspaceModify(data)
    await listWorkspace()
    ElMessage({
      type: 'success',
      message: '成功：' + JSON.stringify(res)
    })
  } catch (error) {
    showError('失败！', error)
  }
}

const deleteWorkspace = async () => {
  let data = await dialog({
    is: workspaceForm,
    showBtn: false,
    props: {
      isDelete: true
    }
  })
  if (data.cancel) return // 取消
  try {
    await showConfirm(
      `此操作将永久删除工作区 ${data.name}, 工作区目录下面的所有数据将被清空, 是否继续?`
    )
    let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
    let res = await svc.workspaceDelete(data.name)
    await listWorkspace()
    ElMessage({
      type: 'success',
      message: '成功：' + JSON.stringify(res)
    })
  } catch (error) {
    showError('失败！', error)
  }
}
</script>
