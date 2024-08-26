<template>
  <ElDialog
    v-model="getVisible"
    v-loading="loading"
    append-to-body
    title="保存模型快照数据"
    width="350px"
    align-center
    @close="closeDialog"
    @open="getList"
  >
    <ElForm ref="formRef" :model="formData" label-width="110px">
      <ElFormItem
        label="保存快照名称："
        :rules="[
          {
            required: true,
            message: 'Please input email address',
            trigger: 'blur'
          }
        ]"
      >
        <ElInput v-model="formData.name" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="closeDialog">取消</ElButton>
        <ElButton type="primary" @click="submitForm(formRef)">确定</ElButton>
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
import { WorldTree } from '@speckle/viewer/dist/modules/tree/WorldTree'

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
const formData = ref({}) as Ref<TFormData>
const loading = ref(false)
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
  if (getChangedColorObj.length <= 0 && getResetObject.length <= 0) {
    ElMessage({
      message: '未检测模型更改数据，请更改再保存快照',
      type: 'warning'
    })
    return
  }
  const snapshotList = getChangedColorObj.map((item: any) => {
    return {
      objectIds: [item.objectId],
      color: item.color,
      alpha: item.alpha
    }
  })
  let isAllOK = true
  if (resourceItems.value.length > 1) {
    const worldTree = instance.getWorldTree()
    const colorDict = {} //改色数据
    const moveDict = {} //移动数据
    for (const oneColor of snapshotList) {
      const objId = oneColor.objectIds[0]
      const commitObjId = getCommitObjIdFromObjId(objId, worldTree)
      const commitId = resourceItems.value.find(
        (x) => x.objectId === commitObjId
      )?.versionId
      if (colorDict[commitId]) {
        colorDict[commitId].push(oneColor)
      } else {
        colorDict[commitId] = [oneColor]
      }
    }
    for (const oneMove of getResetObject) {
      const objId = oneMove.objectId
      const commitObjId = getCommitObjIdFromObjId(objId, worldTree)
      const commitId = resourceItems.value.find(
        (x) => x.objectId === commitObjId
      )?.versionId
      if (moveDict[commitId]) {
        moveDict[commitId].push(oneMove)
      } else {
        moveDict[commitId] = [oneMove]
      }
    }
    for (const resourceItem of resourceItems.value) {
      const commitId = resourceItem.versionId as string
      if (moveDict[commitId] || colorDict[commitId]) {
        const res = await setSnapshot({
          snapshotName: name,
          commitId,
          streamId: projectId.value,
          userId: user?.value?.id,
          colorData: JSON.stringify(colorDict[commitId] ? colorDict[commitId] : []),
          modelData: JSON.stringify(moveDict[commitId] ? moveDict[commitId] : [])
        })
        if (res.code !== 200) {
          isAllOK = false
        }
      }
    }
    if (isAllOK) {
      ElMessage({
        message: '快照保存成功',
        type: 'success'
      })
      getList()
    } else {
      ElMessage({
        message: '快照保存失败',
        type: 'warning'
      })
    }
  } else {
    const resouceID = resourceItems.value[0].versionId as string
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
        message: '快照保存成功',
        type: 'success'
      })
      getList()
    } else {
      ElMessage({
        message: res.msg || '快照保存失败',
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

const getCommitObjIdFromObjId = (
  objId: string,
  worldTree: WorldTree
): string | false => {
  for (const one of Object.values(worldTree.nodeMaps)) {
    if (one.all[objId]) {
      const commitObjId = one.subtreeRoot.model.id.split('/objects/')[1]
      return commitObjId
    }
  }
  return false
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
