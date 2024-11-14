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
import html2canvas from 'html2canvas'
import { position } from 'html2canvas/dist/types/css/property-descriptors/position'
const { instance } = useInjectedViewer()
import { Vector3 } from 'three'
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

watch(getVisible, (val) => {
  if (val) {
    //   TODO:快照截图功能
    const element = document.querySelector('#renderer') as HTMLElement
    html2canvas(element, {
      allowTaint: true,
      useCORS: true,
      scrollY: 0,
      scrollX: 0,
      height: element.clientHeight,
      width: element.clientWidth
    }).then((itsCanvas) => {
      imgUrl.value = base64ToFile(downloadQRImg(itsCanvas))
    })
  }
})

const imgUrl = ref()

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
  loading.value = false
}

// 提交后台
const setSnapshotDetail = (formData: TFormData) => {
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
        const formData = new FormData()
        const direction = new Vector3()
        instance
          .getRenderer()
          .cameraProvider.renderingCamera.getWorldDirection(direction)
        const camera = instance.getRenderer().cameraProvider.renderingCamera
        const cameraData = {
          position: camera.position,
          target: direction
        }
        formData.append('file', imgUrl.value)
        formData.append('snapshotName', name)
        formData.append('streamId', projectId.value)
        formData.append('commitId', commitId)
        formData.append('userId', user?.value?.id)
        formData.append('colorData', JSON.stringify(snapshotList))
        formData.append('modelData', JSON.stringify(getResetObject))
        formData.append('remark', '')
        formData.append('cameraData', JSON.stringify(cameraData))
        fetch('/wbe/sp/objsnapshot/save', {
          method: 'POST',
          body: formData
        }).then((res: any) => {
          if (res.ok === true) {
            ElMessage({
              type: 'success',
              message: '快照保存成功'
            })
          } else {
            ElMessage({
              message: res.msg || '快照保存失败',
              type: 'warning'
            })
          }
        })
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
    const direction = new Vector3()
    instance.getRenderer().cameraProvider.renderingCamera.getWorldDirection(direction)
    const camera = instance.getRenderer().cameraProvider.renderingCamera
    const cameraData = {
      position: camera.position,
      target: direction
    }
    console.log(cameraData)
    const formData = new FormData()
    formData.append('file', imgUrl.value)
    formData.append('snapshotName', name)
    formData.append('streamId', projectId.value)
    formData.append('commitId', resouceID)
    formData.append('userId', user?.value?.id)
    formData.append('colorData', JSON.stringify(snapshotList))
    formData.append('modelData', JSON.stringify(getResetObject))
    formData.append('cameraData', JSON.stringify(cameraData))
    formData.append('remark', '')
    fetch('/wbe/sp/objsnapshot/save', {
      method: 'POST',
      body: formData
    }).then((res: any) => {
      if (res.ok === true) {
        ElMessage({
          type: 'success',
          message: '快照保存成功'
        })
      } else {
        ElMessage({
          message: res.msg || '快照保存失败',
          type: 'warning'
        })
      }
    })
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
const downloadQRImg = (canvas: any) => {
  /** 新Image对象，可以理解为DOM */
  const image = new Image()
  /** 解决跨域 Canvas 污染问题 */
  image.setAttribute('crossOrigin', 'anonymous')
  /** canvas.toDataURL 返回的是一串Base64编码的URL,指定格式 PNG */
  const imgUrl = canvas.toDataURL('image/png')
  image.src = imgUrl
  return imgUrl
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

const base64ToFile = (base64: any) => {
  const byteCharacters = atob(base64.split(',')[1])
  const byteArrays = []
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays.push(byteCharacters.charCodeAt(i))
  }
  const blob = new Blob([new Uint8Array(byteArrays)], { type: 'image/jpeg' })
  const file = new File([blob], '三维场景快照', { type: blob.type })
  console.log(file)
  return file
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
