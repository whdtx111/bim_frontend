<template>
  <div class="page-tabpane">
    <ElButton type="success" plain style="margin-left: 10px" @click="handleNew()">
      上传
    </ElButton>
    <ElTable :data="tableData" style="width: 100%; max-height: 360px">
      <ElTableColumn prop="name" label="名称" />
      <ElTableColumn prop="mapId" label="id" width="150" />
      <ElTableColumn prop="modifyTime" label="更新时间" width="150" />
      <ElTableColumn label="操作">
        <template #default="scope">
          <span class="cursor-pointer pl-2" @click="handleDel(scope)">删除</span>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
  <ElDialog
    v-model="dialogVisible"
    title="Tips"
    width="60%"
    :before-close="handleClose"
  >
    <ElForm
      v-loading="opening"
      :model="form"
      element-loading-text="正在打开图形, 第一次打开时可能需要几十秒至几分钟不等，请稍侯..."
      label-width="120px"
    >
      <ElFormItem label="图名称">
        <ElInput v-model="form.name" />
      </ElFormItem>
      <ElFormItem label="图Id">
        <ElInput v-model="form.mapId" disabled />
      </ElFormItem>
      <ElFormItem label="Activity form">
        <ElUpload
          v-loading="loading"
          class="upload-demo"
          drag
          :limit="1"
          :accept="acceptFormat"
          action="#"
          :auto-upload="false"
          :on-change="onChangeFile"
          element-loading-text="正在上传,请稍侯..."
        >
          <ElIcon class="el-icon--upload" color="#0000ff">
            <UploadFilled />
          </ElIcon>
          <div class="el-upload__text">
            拖放文件 或
            <em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">支持 AutoCAD 的 dwg 和 dxf 文件类型</div>
            <div class="el-upload__tip">{{ supportImageFormat }}</div>
          </template>
        </ElUpload>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="dialogVisible = false">Cancel</ElButton>
        <ElButton type="primary" @click="openUpdateMap">Confirm</ElButton>
      </span>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
const props = defineProps<{
  model: any
  project: any
}>()
import { dwgList, addDwg, deleteDwg } from '~~/lib/auth/services/model'
import vjmap, { IOpenMapParam } from 'vjmap'
import { useAppStore } from '#vjmap/store/app'
import { showError } from '#vjmap/utils/ui'

const app = useAppStore()
const svc = new vjmap.Service(app.serviceUrl, app.accessToken)

const dialogVisible = ref(false)
const loading = ref(false)
const isSetting = ref(false)

const fileid = ref('') // 文件ID
const uploadname = ref('') // 上传的文件名
const maptype = ref('') // 地图类型，空为cad类型,image为图像类型
const opening = ref(false)

const templateRoute = (projectId: string, resourceIdString: string) =>
  `/dataTemplate/${projectId}/models/${encodeURIComponent(resourceIdString)}`

interface DWGFile {
  mapId: string
  name: string
  detail: string
  modifyUser: string
  modifyTime: string
}

const form = reactive({
  name: '',
  mapId: ''
})

const tableData: Ref<DWGFile[]> = ref([])

onMounted(async () => {
  await refreshDwgList()
})

const handleDel = async (scope) => {
  await deleteDwg({ mapId: scope.row.mapId, projectId: props.project.id })
  await refreshDwgList()
}

const refreshDwgList = async () => {
  const list = await dwgList({ projectId: props.project.id })
  app.projectDwgList = list.data.map((item) => {
    return {
      label: item.name,
      value: item.mapId,
      detail: item.detail
    }
  })
  // const list = await dwgList({ projectId: 'a92956eb43' })
  tableData.value = []
  for (const one of list.data) {
    tableData.value.push({
      name: one.name,
      mapId: one.mapId,
      detail: one.detail,
      modifyTime: one.modifyTime,
      modifyUser: one.modifyUser
    })
  }
}

const onChangeFile = async (file: any) => {
  if (!file) return
  loading.value = true // 准备上传
  try {
    const res = await svc.uploadMap(file.raw)
    if (res.error) {
      showError('上传图形失败!', res.error)
      loading.value = false
      return
    }
    loading.value = false // 上传成功
    isSetting.value = true
    form.mapId = res.mapid

    fileid.value = res.fileid
    uploadname.value = res.uploadname
    if (res.maptype === 'cad') res.maptype = ''
    maptype.value = res.maptype ?? ''
    console.log('yes:', res)
  } catch (error) {
    loading.value = false // 上传失败
    showError('上传图形失败!', error)
  }
}

const openUpdateMap = async () => {
  opening.value = true
  try {
    //写死矢量打开
    const mapopenway = vjmap.MapOpenWay.GeomRender
    const res: IOpenMapParam = {
      mapid: form.mapId,
      fileid: fileid.value,
      uploadname: uploadname.value,
      style: vjmap.openMapDarkStyle(), // div为深色背景颜色时，这里也传深色背景样式
      mapopenway,
      mapfrom: undefined,
      mapdependencies: undefined,
      subfrom: undefined,
      subdependencies: undefined,
      imageLeft: undefined,
      imageTop: undefined,
      imageResolution: undefined,
      /** 不使用缺省的字体文件，将使用缺省的型文件来代替字体文件.. */
      notUseDefaultTtfFont: undefined,
      /** 不使用缺省的型文字文件，将使用缺省的字体来代替型文件. */
      notUseDefaultShxFont: undefined,
      /** 不自动替换线型. */
      notReplaceLineType: undefined,
      /* 字符替换规则. openMap返回的字段findFonts为系统查找的字体替换规则。如需修改默认的话，请传入替换的字体规则，如fontReplaceRule: {"tssdeng.shx_1": "_default_.ttc"} */
      fontReplaceRule: ''
      // 如果有密码保护的图，要求输入密码回调，如果不传回调函数的话，将用系统的prompt提示输入
      // cbInputPassword: (param: {
      //   mapid: string
      //   isPasswordError: boolean
      //   tryPasswordCount: number
      //   result: any
      // }): Promise<string> => {
      //   return new Promise((resolve) => {
      //     if (param.tryPasswordCount > 3) {
      //       resolve('') // 如果密码重试次数超过三次
      //     } else {
      //       ElMessageBox.prompt(
      //         '请输入密码或AccessKey',
      //         `打开图 ${param.mapid} 需要密码`,
      //         {
      //           confirmButtonText: '确定',
      //           cancelButtonText: '取消',
      //           inputType: 'password'
      //         }
      //       )
      //         .then(({ value }) => {
      //           resolve(value)
      //         })
      //         .catch(() => {
      //           resolve('')
      //         })
      //     }
      //   })
      // }
    }
    const data = await svc.openMap(res)
    opening.value = false
    if (data.error) {
      showError('打开图形失败!', data.error)
    } else {
      //这里插入己方后端逻辑
      const uploadRes = await addDwg({
        name: form.name,
        mapId: form.mapId,
        projectId: props.project.id,
        detail: {},
        modifyUser: ''
      })
      if (uploadRes.code === 200) {
        dialogVisible.value = false
      }
    }
    await refreshDwgList()
  } catch (error) {
    opening.value = false
    showError('上传图形错误!', error)
  }
}

const handleNew = () => {
  dialogVisible.value = true
}
</script>
<style scoped>
.page-tabpane {
  width: calc(100%);
  padding: 10px 0;
  margin: 0px auto;
  &-title {
    div {
      display: inline-block;
    }
  }
  &-list {
    height: 310px;
    overflow-y: scroll;
  }
  &-item {
    background-color: #fff;
    font-size: 12px;
    div {
      display: inline-block;
    }
    .-algin-2 {
      vertical-align: -2px;
    }
  }
}
</style>
