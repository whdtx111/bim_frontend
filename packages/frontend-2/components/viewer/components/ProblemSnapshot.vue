<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      class="dialog"
      modal-class="problem-snapshot"
      width="25%"
      append-to-body
      align-center
      :show-close="false"
      :close-on-click-modal="false"
      :modal="false"
      @close="handleClose"
    >
      <template #header>
        <div
          class="el-dialog__title flex flex-row flex-wrap justify-between items-center px-4 pt-4"
        >
          <span>问题快照</span>
          <div class="flex gap-2">
            <ElIcon v-if="!dialog.isEdit" class="cursor-pointer" @click="handleEdit">
              <Edit />
            </ElIcon>
            <ElIcon class="cursor-pointer" @click="handleClose">
              <Close />
            </ElIcon>
          </div>
        </div>
      </template>
      <ElForm
        ref="formRef"
        v-loading="dialog.loading"
        :model="form"
        class="w-full"
        label-position="top"
        size="default"
        :rules="rules"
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
              <ElRadioGroup
                v-if="dialog.isEdit"
                v-model="form.checkStatus"
                @change="handleGetUploadList"
              >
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
              <ElFormItem :label="dialog.isEdit ? '问题描述' : '问题记录'">
                <ElInput
                  v-if="dialog.isEdit"
                  v-model="form.detail"
                  type="textarea"
                  :rows="2"
                  clearable
                ></ElInput>
                <span v-else>{{ form.detail }}</span>
              </ElFormItem>
            </template>
            <template v-if="form.checkStatus === '4'">
              <ElFormItem v-if="!dialog.isEdit" label="问题记录">
                <span>{{ form.detail }}</span>
              </ElFormItem>
              <ElFormItem :label="dialog.isEdit ? '整改描述' : '整改记录'">
                <ElInput
                  v-if="dialog.isEdit"
                  v-model="form.detailModify"
                  type="textarea"
                  :rows="2"
                  clearable
                ></ElInput>
                <span v-else>{{ form.detailModify }}</span>
              </ElFormItem>
            </template>

            <ElFormItem label="负责人">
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

            <ElFormItem v-if="['1', '4'].includes(form.problemStatus)" label="闭合日期">
              <span>{{ form.closeTime }}</span>
            </ElFormItem>

            <ElFormItem :class="{ 'empty-form-item': form.fileList.length === 0 }">
              <template #label>
                <div class="flex items-center gap-2 upload">
                  <span>上传图片</span>
                  <ElUpload
                    action="/wbe/sp/xiasan/uploadFile.do"
                    accept="image/*,video/*"
                    :data="handleGetUploadData"
                    :show-file-list="false"
                    :before-upload="handleFileBeforeUpload"
                    :on-progress="handleFileUploadProgress"
                    :on-success="handleFileUploadSuccess"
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
                @remove-picture="handleRemovePicture"
              ></ViewerComponentsUploadPicture>
            </ElFormItem>

            <ElFormItem v-if="dialog.isEdit">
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
              <ElRadioGroup v-model="form.checkStatus" @change="handleGetUploadList">
                <ElRadio
                  v-for="{ label, value } in checkStatusList"
                  :key="value"
                  :label="label"
                  :value="value"
                ></ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <template v-if="form.checkStatus === '2'">
              <ElFormItem label="问题描述">
                <ElInput
                  v-model="form.detail"
                  type="textarea"
                  :rows="2"
                  clearable
                ></ElInput>
              </ElFormItem>
              <ElFormItem label="负责人">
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
                  <span>上传图片</span>
                  <ElUpload
                    action="/wbe/sp/xiasan/uploadFile.do"
                    accept="image/*,video/*"
                    :data="handleGetUploadData"
                    :show-file-list="false"
                    :before-upload="handleFileBeforeUpload"
                    :on-progress="handleFileUploadProgress"
                    :on-success="handleFileUploadSuccess"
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
                @remove-picture="handleRemovePicture"
              ></ViewerComponentsUploadPicture>
            </ElFormItem>

            <ElFormItem>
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
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { ElTag, ElAvatar, ElDatePicker, UploadFile, UploadFiles } from 'element-plus'
import { CirclePlus } from '@element-plus/icons-vue'
import { cloneDeep, isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'
import { emit } from '~/lib/common/helpers/emitter'
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'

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
  detail: '',
  detailModify: '',
  checkUser: '',
  problemStatus: '',
  problemStatusLabel: ''
}
const formRef = ref()
const form = ref(initForm)

const rules = ref({})

const select: any = ref({
  checkStatus: [
    { label: '合格', value: '1' },
    { label: '不合格', value: '2' },
    { label: '整改后合格', value: '4' }
  ],
  checkUser: [
    { label: '张三', value: '1' },
    { label: '李四', value: '2' }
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

const handleGetLastTimeStr = (time: string) => {
  if (time) {
    return dayjs(new Date(time)).fromNow().replace(' ', '')
  }
  return dayjs(new Date()).format('YYYY-MM-DD HH:mm')
}

const handleGetSelectLabelByValue = (selectData: any, value: any, isMulti = false) => {
  return isMulti
    ? selectData
        .filter((item: any) => value.includes(item.value))
        .map((item: any) => item.label)
        .join(',')
    : selectData.find((item: any) => item.value === value)?.label ?? ''
}

const handleGetUploadData = async () => {
  const { objectId, checkStatus, objectName: elementId } = unref(form)
  return {
    objectId,
    elementId,
    branchId: resourceItems.value.map((item: any) => item.modelId).join(','),
    streamId: appStore.projectId,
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
    const params = await handleGetUploadData()
    const { success, data } = (await fetchService.get(
      '/sp/xiasan/getXiaSanPicList.do',
      params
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

const handleFileBeforeUpload = (file) => {
  //解决上传退出全屏
  emit.emit('file-upload-mobile')
}
const handleFileUploadProgress = () => {
  dialog.value = {
    ...unref(dialog),
    loading: true
  }
}

const handleFileUploadSuccess = (
  response: any,
  uploadFile: UploadFile,
  uploadFiles: UploadFiles
) => {
  try {
    if (response.success) {
      ElMessage.success('上传成功')
      handleGetUploadList()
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
    return ElMessage.warning('负责人不能为空')
  }
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { checkStatus, checkTime, checkUser, detail, detailModify, id } = unref(form)
    const params = {
      ...(await handleGetUploadData()),
      checkStatus,
      data: {
        checkUser: checkUser?.split(',').filter(Boolean),
        checkTime,
        detail,
        detailModify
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
            data: { checkTime, detail, detailModify, checkUser }
          }
        ] = data
        form.value = {
          ...unref(form),
          checkStatus,
          checkTime,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          closeTime: dayjs(new Date(modifyTime)).format('YYYY-MM-DD'),
          detail,
          detailModify,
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

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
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
