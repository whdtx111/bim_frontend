<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      class="dialog"
      modal-class="problem-snapshot"
      width="328px"
      append-to-body
      align-center
      :show-close="false"
      :close-on-click-modal="false"
      :modal="false"
      :lock-scroll="false"
      @close="handleClose"
    >
      <template #header>
        <div
          class="el-dialog__title flex flex-row flex-wrap justify-between items-center px-4 pt-4"
        >
          <span>问题快照</span>
          <div class="flex gap-2">
            <ElIcon
              v-if="hasPermission && !dialog.isEdit"
              class="cursor-pointer"
              @click="handleEdit"
            >
              <Edit />
            </ElIcon>
            <ElIcon class="cursor-pointer" @click="handleClose">
              <Close />
            </ElIcon>
          </div>
        </div>
      </template>
      <ElScrollbar>
        <ElForm
          ref="formRef"
          v-loading="dialog.loading"
          :model="form"
          class="w-full"
          label-position="top"
          size="default"
          :rules="rules"
          style="max-height: 80vh"
        >
          <section class="preview p-3 flex" :style="{ 'background-color': form.color }">
            <div class="w-[95px] image mr-3">
              <img v-if="imgSrc" :src="imgSrc" class="h-full w-full" />
              <PreviewImage v-else :preview-url="appStore.modelInfo?.previewUrl" />
            </div>
            <div class="flex flex-1 flex-col justify-between preview-container">
              <div class="w-full flex justify-between preview-container-top">
                <span class="title">{{ form.objectName }}</span>
                <ElTag>
                  <span :style="{ color: form.color }">
                    {{ form.problemStatusLabel }}
                  </span>
                </ElTag>
              </div>
              <div class="flex items-center justify-between preview-container-bottom">
                <span class="flex items-center">
                  <ElAvatar :src="activeUser.avatar" :size="24"></ElAvatar>
                  <span class="pl-2 name">{{ activeUser.name }}</span>
                </span>
                <span v-if="['1', '2', '4'].includes(form.problemStatus)" class="name">
                  {{ handleGetLastTimeStr(form.closeTime) }}
                </span>
              </div>
            </div>
          </section>
          <section class="content p-3">
            <!--  合格      不合格  整改后合格-->
            <template v-if="['1', '2', '4'].includes(form.problemStatus)">
              <ElFormItem label="检查状态">
                <ElRadioGroup v-if="dialog.isEdit" v-model="form.checkStatus">
                  <ElRadio
                    v-for="{ label, value } in checkStatusList"
                    :key="value"
                    :label="label"
                    :value="value"
                  ></ElRadio>
                </ElRadioGroup>
                <span v-else>{{ form.problemStatusLabel }}</span>
              </ElFormItem>
              <!--不合格  整改后合格 -->
              <template v-if="form.checkStatus === '2'">
                <ElFormItem label="问题记录">
                  <ElCheckboxGroup v-if="dialog.isEdit" v-model="form.detail">
                    <ElCheckbox
                      v-for="{ value, label } in select.detail"
                      :key="value"
                      :value="value"
                      class="w-[20%]"
                    >
                      <span>{{ label }}</span>
                    </ElCheckbox>
                    <ElInput
                      v-if="form.detail.includes('8')"
                      v-model="form.detailOther"
                      clearable
                      class="!absolute !inline-block !right-0 !min-w-[130px] !w-[150px]"
                      placeholder="请输入问题描述"
                    ></ElInput>
                  </ElCheckboxGroup>
                  <span v-else>{{ handleFormDetail() }}</span>
                </ElFormItem>
              </template>
              <template v-if="form.checkStatus === '4'">
                <ElFormItem v-if="!dialog.isEdit" label="问题记录">
                  <span>{{ handleFormDetail() }}</span>
                </ElFormItem>
              </template>

              <ElFormItem label="检查人">
                <ElInput
                  v-if="dialog.isEdit"
                  v-model="form.checkUser"
                  clearable
                ></ElInput>
                <span v-else>{{ form.checkUser }}</span>
              </ElFormItem>
              <ElFormItem label="检查日期">
                <ElDatePicker
                  v-if="dialog.isEdit"
                  v-model="form.checkTime"
                  :editable="false"
                  class="!w-full"
                  value-format="YYYY-MM-DD"
                ></ElDatePicker>
                <span v-else>{{ form.checkTime }}</span>
              </ElFormItem>

              <ElFormItem
                v-if="['1', '4'].includes(form.problemStatus)"
                label="闭合日期"
              >
                <span>{{ form.closeTime }}</span>
              </ElFormItem>

              <ElFormItem :class="{ 'empty-form-item': form.fileList.length === 0 }">
                <template #label>
                  <div class="flex items-center gap-2 upload">
                    <span>上传图片/视频</span>
                    <ElUpload
                      v-if="dialog.isEdit"
                      ref="fileUploadRef"
                      accept="image/*,video/*"
                      :data="handleGetUploadData"
                      :show-file-list="false"
                      :auto-upload="false"
                      :on-change="handleUploadFileChange"
                      multiple
                    >
                      <ElButton
                        type="text"
                        :disabled="!form.checkStatus"
                        :icon="CirclePlus"
                      ></ElButton>
                    </ElUpload>
                  </div>
                </template>
                <ViewerComponentsUploadPicture
                  :form="form"
                  :is-edit="dialog.isEdit"
                  @remove-picture="handleRemovePicture"
                ></ViewerComponentsUploadPicture>
              </ElFormItem>

              <ElFormItem v-if="hasPermission && dialog.isEdit">
                <ElButton
                  type="primary"
                  class="w-full"
                  :disabled="!form.checkStatus"
                  @click="handlePublish"
                >
                  发布
                </ElButton>
              </ElFormItem>
            </template>

            <!--        待检查-->
            <template v-if="form.problemStatus === '3'">
              <ElFormItem label="检查状态">
                <ElRadioGroup v-model="form.checkStatus">
                  <ElRadio
                    v-for="{ label, value } in checkStatusList"
                    :key="value"
                    :label="label"
                    :value="value"
                  ></ElRadio>
                </ElRadioGroup>
              </ElFormItem>
              <template v-if="form.checkStatus === '2'">
                <ElFormItem label="问题记录">
                  <ElCheckboxGroup v-model="form.detail">
                    <ElCheckbox
                      v-for="{ value, label } in select.detail"
                      :key="value"
                      :value="value"
                      class="w-[20%]"
                    >
                      <span>{{ label }}</span>
                    </ElCheckbox>
                    <ElInput
                      v-if="form.detail.includes('8')"
                      v-model="form.detailOther"
                      clearable
                      class="!absolute !inline-block !right-0 !min-w-[130px] !w-[150px]"
                      placeholder="请输入问题描述"
                    ></ElInput>
                  </ElCheckboxGroup>
                </ElFormItem>
                <ElFormItem label="检查人">
                  <ElInput v-model="form.checkUser" clearable></ElInput>
                </ElFormItem>
                <ElFormItem label="检查日期">
                  <ElDatePicker
                    v-model="form.checkTime"
                    class="!w-full"
                    :editable="false"
                    value-format="YYYY-MM-DD"
                  ></ElDatePicker>
                </ElFormItem>
              </template>
              <ElFormItem :class="{ 'empty-form-item': form.fileList.length === 0 }">
                <template #label>
                  <div class="flex items-center gap-2 upload">
                    <span>上传图片/视频</span>
                    <ElUpload
                      v-if="dialog.isEdit"
                      ref="fileUploadRef"
                      accept="image/*,video/*"
                      :data="handleGetUploadData"
                      :show-file-list="false"
                      :auto-upload="false"
                      :on-change="handleUploadFileChange"
                      multiple
                    >
                      <ElButton
                        type="text"
                        :disabled="!form.checkStatus"
                        :icon="CirclePlus"
                      ></ElButton>
                    </ElUpload>
                  </div>
                </template>
                <ViewerComponentsUploadPicture
                  :form="form"
                  :is-edit="dialog.isEdit"
                  @remove-picture="handleRemovePicture"
                ></ViewerComponentsUploadPicture>
              </ElFormItem>

              <ElFormItem v-if="hasPermission">
                <ElButton
                  type="primary"
                  class="w-full"
                  :disabled="!form.checkStatus"
                  @click="handlePublish"
                >
                  发布
                </ElButton>
              </ElFormItem>
            </template>
          </section>
        </ElForm>
      </ElScrollbar>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="tsx" setup>
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import {
  ElTag,
  ElAvatar,
  ElDatePicker,
  UploadFile,
  UploadFiles,
  ElInput
} from 'element-plus'
import { CirclePlus } from '@element-plus/icons-vue'
import { cloneDeep, isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'
import { emit } from '~/lib/common/helpers/emitter'
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { isMobileDevice } from '~~/lib/common/helpers/utils'

dayjs.extend(relativeTime) // 相对时间

const emits = defineEmits(['success'])
const appStore = useAppStore()

const {
  viewer: { instance },
  ui: {
    columnColor,
    isOnlyWeld,
    filters: { selectedObjects }
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()

const fetchService = new FetchService()
const { activeUser } = useActiveUser()

const dialog = ref({
  visible: false,
  loading: false,
  row: null,
  isEdit: false
})

const initForm = {
  checkTime: '',
  closeTime: '',
  fileList: [],
  checkStatus: '',
  detail: [],
  detailOther: '',
  checkUser: '',
  problemStatus: '',
  problemStatusLabel: '',
  uploadUser: ''
}
const fileUploadRef = ref()
const formRef = ref()
const form = ref(initForm)

const rules = ref({})

const hasPermission = ref(true)

const select: any = ref({
  checkStatus: [
    { label: '合格', value: '1' },
    { label: '不合格', value: '2' },
    { label: '整改后合格', value: '4' }
  ],
  checkUser: [
    { label: '张三', value: '1' },
    { label: '李四', value: '2' }
  ],
  detail: [
    { value: '1', label: '漏焊' },
    { value: '2', label: '气孔' },
    { value: '3', label: '夹渣' },
    { value: '4', label: '未焊满' },
    { value: '5', label: '咬边' },
    { value: '6', label: '未熔透' },
    { value: '7', label: '未熔合' },
    { value: '8', label: '其他' }
  ]
})

const imgSrc = computed(() => {
  // eslint-disable-next-line no-unsafe-optional-chaining
  const [{ url = '' } = {}] = unref(form)?.fileList.filter((file: any) =>
    isImage(file.name)
  )
  return url
})

const checkStatusList = computed(() => {
  const { checkStatus } = unref(select)
  const { problemStatus } = unref(form)
  let statusList: any = checkStatus.filter((item: any) => item.value !== '4')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  if (problemStatus === '2') {
    statusList = checkStatus.filter((item: any) => item.value !== '1')
  }
  if (problemStatus === '1') {
    statusList = checkStatus.filter((item: any) => item.value !== '4')
  }
  if (problemStatus === '4') {
    statusList = checkStatus.filter((item: any) => item.value !== '1')
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return statusList
})

const isImage = (filename: string) =>
  /\.(gif|jpe?g|tiff?|png|webp|bmp)$/i.test(filename)

const handleFormDetail = () => {
  const { detail, detailOther } = unref(form)
  return detail
    ?.map((key: string) => {
      if (key === '8') {
        return `【${detailOther}】`
      } else {
        return `【${
          unref(select).detail.find((item: any) => item.value === key)?.label
        }】`
      }
    })
    .join(' ')
}

const handleGetLastTimeStr = (time: string) => {
  if (time) {
    return dayjs(new Date(time)).fromNow().replace(' ', '')
  }
  return dayjs(new Date()).format('YYYY-MM-DD HH:mm')
}

const handleGetUploadData = async () => {
  const { objectId, checkStatus, objectName: elementId, uploadUser } = unref(form)
  return {
    objectId,
    elementId,
    uploadUser,
    branchId: resourceItems.value.map((item: any) => item.modelId).join(','),
    streamId: project.value?.id || useRoute().params?.id,
    commitId: resourceItems.value.map((item: any) => item.versionId).join(','),
    checkStatus,
    modifyUser: activeUser.value.name
  }
}

const handleRemovePicture = async (file) => {
  const params = {
    id: file.id
  }
  const { success } = (await fetchService.bodyPost(
    '/sp/xiasan/deleteFile.do',
    params
  )) as any
  if (success) {
    ElMessage.success('删除成功')
    await handleGetUploadList()
  }
}

const handleGetUploadList = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { elementId, streamId } = await handleGetUploadData()
    const { success, data } = (await fetchService.get(
      '/sp/xiasan/getXiaSanPicList.do',
      {
        elementId,
        streamId
      }
    )) as any

    let fileList = data
    const {
      public: { apiOrigin, IS_SSL }
    } = useRuntimeConfig()

    if (IS_SSL) {
      fileList = data.map((item: any) => {
        const origin = new URL(item.url).origin
        item.url = item.url.replace(origin, apiOrigin)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return item
      })
    }
    if (success) {
      form.value = {
        ...unref(form),
        fileList
      }
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleUploadFileChange = (uploadFile, uploadFileList) => {
  //解决上传退出全屏
  emit.emit('file-upload-mobile')
  ElMessageBox.close()
  ElMessageBox({
    title: '检查人',
    buttonSize: 'default',
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    showCancelButton: true,
    customClass: 'message-box-upload-user',
    message: () => {
      return h(ElInput, {
        placeholder: '请输入检查人姓名',
        size: 'default',
        clearable: true,
        modelValue: form.value.uploadUser,
        'onUpdate:modelValue': (val: string) => {
          form.value.uploadUser = val
        }
      })
    }
  }).then(() => {
    handleSubmitUpload(uploadFileList)
  })
}

const handleSubmitUpload = async (uploadFileList: any) => {
  const uploadParams: any = await handleGetUploadData()
  const formData = new FormData() //  用FormData存放上传文件
  uploadFileList.forEach((file: any) => {
    formData.append('files', file.raw)
  })
  Object.keys(uploadParams).forEach((key) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    formData.append(key, uploadParams[key])
  })

  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { success } = (await fetchService.ajaxUpload('/sp/xiasan/uploadFiles.do', {
      formData
    })) as any

    if (success) {
      ElMessage.success('上传成功')
      //清空上传列表
      fileUploadRef.value.clearFiles()
      await handleGetUploadList()
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handlePublish = async () => {
  const { checkUser, checkStatus, problemStatus } = unref(form)
  if (checkStatus === '2' && isEmpty(checkUser)) {
    // 状态为不合格
    return ElMessage.warning('检查人不能为空')
  }
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { checkStatus, checkTime, checkUser, detail, detailOther, id } = unref(form)
    const params = {
      ...(await handleGetUploadData()),
      checkStatus,
      data: {
        checkUser: checkUser?.split(',').filter(Boolean),
        checkTime,
        detail,
        detailOther
      }
    }
    if (problemStatus === '3') {
      //待检查
      const { success, data } = (await fetchService.post(
        '/sp/xiasan/addXiaSanShot.do',
        params
      )) as any
      if (success) {
        ElMessage.success('发布成功')
        emits('success')
      }
    } else {
      //更新
      const { success, data } = (await fetchService.post(
        '/sp/xiasan/updateXiaSanShot.do',
        {
          ...params,
          id
        }
      )) as any
      if (success) {
        ElMessage.success('发布成功')
        dialog.value = {
          ...unref(dialog),
          loading: false
        }
        emits('success')
      }
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleOpen = async (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    isEdit: false,
    loading: true
  }
  form.value = {
    ...unref(form),
    ...(row ?? {})
  }
  if (row.problemStatus === '3') {
    //待检查
    dialog.value = {
      ...unref(dialog),
      visible: true,
      isEdit: true,
      loading: false
    }
  } else {
    try {
      // 合格  不合格 拿取查询字段记录
      const params = {
        objectId: row.objectId
      }
      const { success, data } = (await fetchService.get(
        '/sp/xiasan/xiaSanShotSearchFilter.do',
        params
      )) as any
      if (success) {
        const [
          {
            checkStatus,
            modifyTime,
            id,
            data: { checkTime, detail, detailOther, checkUser }
          }
        ] = data
        form.value = {
          ...unref(form),
          checkStatus,
          checkTime,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          closeTime: dayjs(new Date(modifyTime)).format('YYYY-MM-DD'),
          detail: detail || [],
          detailOther,
          id,
          checkUser: checkUser.join(',')
        }
      }
    } finally {
      dialog.value = {
        ...unref(dialog),
        loading: false
      }
    }
  }
  await handleGetUploadList()
}

const handleEdit = () => {
  dialog.value = {
    ...unref(dialog),
    isEdit: true
  }
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false,
    row: null
  }
  handleInitForm()
  handleResetForm()
}

const handleInitForm = () => {
  form.value = cloneDeep(initForm)
}

const handleResetForm = () => {
  formRef.value.resetFields()
}

const handleCanEditable = async () => {
  const params = {
    streamId: project.value?.id || useRoute().params?.id,
    commitId: resourceItems.value.map((item: any) => item.versionId).join(',')
  }
  const { code, data } = (await fetchService.get(
    '/bff/psql/xiasan/noeditable',
    params
  )) as any

  if (code === 200) {
    hasPermission.value = !data?.includes(activeUser.value.id)
  }
}
onMounted(() => {
  handleCanEditable()
})

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.message-box-upload-user {
  .el-message-box__message {
    width: 100%;
  }
}
.problem-snapshot {
  pointer-events: none;
  .el-dialog {
    pointer-events: auto;
    margin-left: 20px !important;
    padding: 0 !important;
    min-width: 300px;
  }

  .preview {
    height: 96px;

    .image {
      background-color: #9e9e9e;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    &-container {
      &-top {
        .title {
          font-size: 20px;
          font-weight: 600;
          line-height: 19px;
          text-align: left;
          color: #fff;
        }
      }

      &-bottom {
        .name {
          font-size: 12px;
          color: #fff;
        }
      }
    }
  }

  .content {
    .el-form-item {
      margin-bottom: 6px;

      &__label {
        font-weight: 600;
      }

      &.empty-form-item {
        .el-form-item__content {
          display: flex;
          justify-content: center;
        }
      }
    }

    .el-form-item__label {
      margin-bottom: 2px;
      color: #101828;

      .upload {
        > div {
          display: flex;
        }
      }
    }
  }
}
</style>
