<template>
  <ElUpload
    ref="upload"
    action="#"
    :multiple="true"
    :on-change="handleFilesChange"
    :show-file-list="false"
    :auto-upload="false"
    accept=".rvt, .ifc, .obj, .stl, .dwg, .pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx"
  >
    <ElButton type="primary" size="default">
      <i class="iconfont icon-share-01"></i>
      <span class="pl-1">上传文件</span>
    </ElButton>
  </ElUpload>
</template>
<script setup lang="ts">
import { FetchService } from '~~/lib/server/fetch/service'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { mapProjectDocByProjectId, informAIWithFile } from '~~/lib/auth/services/ai'
import { dwgList, addDwg, deleteDwg } from '~~/lib/auth/services/model'
import vjmap, { IOpenMapParam } from 'vjmap'
import { useAppStore } from '#vjmap/store/app'
import { showError } from '#vjmap/utils/ui'
import { useCreateNewModel } from '~/lib/projects/composables/modelManagement'
import { useMixpanel } from '~/lib/core/composables/mp'
import { useFileImport } from '~/lib/core/composables/fileImport'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { usePrepareUploadableFiles } from '~/lib/form/composables/fileUpload'
const {
  public: { SMARTLINK_MINIO }
} = useRuntimeConfig()
const app = useAppStore()
const svc = new vjmap.Service(app.serviceUrl, app.accessToken)

const emit = defineEmits(['init-event'])

const fetchService = new FetchService()
const { triggerNotification } = useGlobalToast()

const { activeUser } = useActiveUser()
const createModel = useCreateNewModel()
const mp = useMixpanel()

const route = useRoute()
const projectId = computed(() => route.params.id as string)

const aiRelateDoc = async (url: Array<string>, fileName) => {
  try {
    // const res1 = await mapProjectDocByProjectId(projectId.value)
    const data = {
      project_name: projectId.value,
      file_path: url[0],
      file_name: fileName
    }
    const res2 = await informAIWithFile(data)
  } catch (error) {}
}

const handleFilesChange = async (file: any) => {
  console.log('file:', file)
  const maxSize = 1024 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage({
      type: 'error',
      message: '单个文件大小不能超过1GB!'
    })
    return
  }

  // 单独处理rvt文件
  if (/\.rvt/i.test(file.name)) {
    const formData = new FormData()
    formData.append('file', file.raw)
    fetch('/upload/uploadFile', {
      method: 'POST',
      body: formData
    }).then((res: any) => {
      if (res.code === 200) {
        ElMessage.closeAll()
        aiRelateDoc(res.data, file.name)
        ElMessage({
          type: 'success',
          message: '文件上传成功'
        })
      }
    })
    return
  }

  // 单独处理dwg格式
  if (/\.dwg$/i.test(file.name)) {
    //首先是验证上传文件
    const form = {
      mapId: '',
      maptype: '',
      fileid: '',
      uploadname: ''
    }
    try {
      const res = await svc.uploadMap(file.raw)
      if (res.error) {
        showError('上传图形失败!', res.error)
        return
      }
      form.mapId = res.mapid
      form.fileid = res.fileid
      form.uploadname = res.uploadname
      if (res.maptype === 'cad') res.maptype = ''
      form.maptype = res.maptype ?? ''
    } catch (error) {
      showError('上传图形失败!', error)
    }
    //第二部上传自己后端 同时扔到 vjmap 的 server 处理
    //这里插入己方后端逻辑
    const formD = new FormData()
    formD.append('name', form.uploadname)
    formD.append('mapId', form.mapId)
    formD.append('detail', '{}')
    formD.append('projectId', projectId.value)
    formD.append('modifyUser', '{}')
    formD.append('uploadFile', file.raw)

    fetch('/wbe/sp/dwg/addDwgFile.do', {
      method: 'POST',
      // headers: {
      //   'Content-Type': 'multipart/form-data'
      // },
      body: formD
    }).then((res: any) => {
      if (res.status === 200) {
        aiRelateDoc(res.data, file.name)
        ElMessage.closeAll()
        ElMessage({
          type: 'success',
          message: '文件上传成功'
        })
      }
    })
    try {
      //写死矢量打开
      const mapopenway = vjmap.MapOpenWay.GeomRender
      const res: IOpenMapParam = {
        mapid: form.mapId,
        fileid: form.fileid,
        uploadname: form.uploadname,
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
      }
      const data = await svc.openMap(res)
      if (data.error) {
        showError('打开图形失败!', data.error)
      }
    } catch (error) {
      showError('上传图形错误!', error)
    }
    emit('init-event')
    return
  }

  // 文件后缀是 .IFC/.ifc, .OBJ/.obj 或 .STL/.stl
  if (/\.(ifc|obj|stl)$/i.test(file.name)) {
    //创建模型文件卡片
    const result: any = await createModel({
      name: file.name,
      projectId: projectId.value
    })
    mp.track('Branch Action', { type: 'action', name: 'create', mode: 'dialog' })
    const { buildUploadableFiles } = usePrepareUploadableFiles({
      sizeLimit: 1024 * 1024 * 1000,
      countLimit: 10,
      accept: '.ifc,.stl,.obj,.rvt',
      multiple: false,
      disabled: false
    })
    const files = buildUploadableFiles([file.raw])
    const params = {
      files,
      userId: activeUser.value.id,
      projectId: projectId.value,
      streamId: projectId.value,
      branchId: result.id,
      modelName: result.name,
      branchName: result.name
    }
    //加入模型文件
    const { onFilesSelected } = useFileImport(params)
    await onFilesSelected(params)
    emit('init-event')
    return
  }

  const formData = new FormData()
  formData.append('files', file.raw)
  formData.append('streamId', projectId.value || '')
  formData.append('modifyUser', 'admin')

  fetchService
    .ajaxUpload('/sp/modelMain/uploadFiles.do', { formData, size: file.size })
    .then((res: any) => {
      console.log('upload res:', res)
      // console.log('json:', res.json());
      if (res.code === 200) {
        triggerNotification({
          type: ToastNotificationType.Success,
          title: '文件上传成功'
        })
        aiRelateDoc(res.data, file.name)
      } else {
        triggerNotification({
          type: ToastNotificationType.Danger,
          title: res.msg
        })
      }
      emit('init-event')
    })
}
</script>
