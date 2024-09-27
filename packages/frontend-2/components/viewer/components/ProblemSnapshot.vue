<template>
  <client-only>
    <el-dialog
      v-model="dialog.visible"
      class="problem-snapshot dialog"
      width="25%"
      append-to-body
      align-center
      :show-close="false"
      @close="handleClose"
    >
      <template #header>
        <div
          class="el-dialog__title flex flex-row flex-wrap justify-between items-center px-4 pt-4"
        >
          <span>问题快照</span>
          <div class="flex gap-2">
            <ElIcon v-if="!dialog.isEdit" class="cursor-pointer" @click="handleEdit">
              <Edit/>
            </ElIcon>
            <ElIcon class="cursor-pointer" @click="handleClose">
              <Close/>
            </ElIcon>
          </div>
        </div>
      </template>
      <el-form
        v-loading="dialog.loading"
        ref="formRef"
        :model="form"
        class="w-full"
        label-position="top"
        size="default"
        :rules="rules"
      >
        <section class="preview p-3 flex" :style="{'background-color' : form.color}">
          <div class="w-[95px] image mr-3">
            <PreviewImage :preview-url="appStore.modelInfo.previewUrl"/>
          </div>
          <div class="flex flex-1 flex-col justify-between preview-container">
            <div class="w-full flex justify-between preview-container-top">
              <span class="title">{{ form.objectName }}</span>
              <el-tag>
                <span :style="{color : form.color}">{{ form.problemStatusLabel }}</span>
              </el-tag>
            </div>
            <div class="flex items-center justify-between preview-container-bottom">
              <span class="flex items-center">
                <el-avatar :src="activeUser.avatar" :size="24"></el-avatar>
                <span class="pl-2 name">{{ activeUser.name }}</span>
              </span>
              <span class="name"
                    v-if="['1','2'].includes(form.problemStatus)">{{ handleGetLastTimeStr(form.closeTime) }}</span>
            </div>
          </div>
        </section>
        <section class="content p-3">

          <!--  合格      不合格-->
          <template v-if="['1','2'].includes(form.problemStatus)">
            <el-form-item label="检查状态">
              <el-radio-group v-if="dialog.isEdit" v-model="form.checkStatus">
                <el-radio v-for="{label,value} in select.checkStatus" :key="value" :label="label"
                          :value='value'></el-radio>
              </el-radio-group>
              <span v-else>{{ form.problemStatusLabel }}</span>
            </el-form-item>
            <!--不合格-->
            <template v-if="form.checkStatus === '2'">
              <el-form-item label="问题状态">
                <el-select v-if="dialog.isEdit" v-model="form.taskStatus" clearable filterable>
                  <el-option v-for="{label,value} in select.taskStatus" :key="value" :label="label"
                             :value='value'></el-option>
                </el-select>
                <span v-else>{{ handleGetSelectLabelByValue(select.taskStatus, form.taskStatus) }}</span>
              </el-form-item>
              <el-form-item label="问题描述">
                <el-input v-if="dialog.isEdit" v-model="form.detail" type="textarea" :rows="2"
                          clearable></el-input>
                <span v-else>{{ form.detail }}</span>
              </el-form-item>
              <el-form-item label="负责人">
                <el-input v-if="dialog.isEdit" v-model="form.checkUser" clearable></el-input>
                <span v-else>{{ form.checkUser }}</span>
              </el-form-item>
              <el-form-item label="检查日期">
                <el-date-picker v-if="dialog.isEdit" v-model="form.checkTime" class="!w-full"
                                value-format="YYYY-MM-DD"></el-date-picker>
                <span v-else>{{ form.checkTime }}</span>
              </el-form-item>
            </template>

            <el-form-item label="闭合日期" v-if="form.problemStatus === '1'">
              <span>{{ form.closeTime }}</span>
            </el-form-item>
            <el-form-item :class="{'empty-form-item' : form.fileList.length === 0}">
              <template #label>
                <div class="flex items-center gap-2 upload">
                  <span>上传图片</span>
                  <el-upload
                    action="/wbe/sp/xiasan/uploadFile.do"
                    accept="image/*"
                    :data="handleGetUploadData"
                    :show-file-list="false"
                    :on-progress = "handleFileUploadProgress"
                    :on-success="handleFileUploadSuccess"
                  >
                    <ElIcon class="cursor-pointer">
                      <CirclePlus size="18"/>
                    </ElIcon>
                  </el-upload>
                </div>
              </template>
              <ViewerComponentsUploadPicture :form="form"
                                             @remove-picture="handleRemovePicture"></ViewerComponentsUploadPicture>
            </el-form-item>

            <el-form-item v-if="dialog.isEdit">
              <el-button type="primary" class="w-full" @click="handlePublish">发布</el-button>
            </el-form-item>
          </template>

          <!--        待检查-->
          <template v-if="form.problemStatus === '3'">
            <el-form-item label="检查状态">
              <el-radio-group v-model="form.checkStatus">
                <el-radio v-for="{label,value} in select.checkStatus" :key="value" :label="label"
                          :value='value'></el-radio>
              </el-radio-group>
            </el-form-item>
            <template v-if="form.checkStatus === '2'">
              <el-form-item label="问题状态">
                <el-select v-model="form.taskStatus" clearable filterable>
                  <el-option v-for="{label,value} in select.taskStatus" :key="value" :label="label"
                             :value='value'></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="问题描述">
                <el-input v-model="form.detail" type="textarea" :rows="2" clearable></el-input>
              </el-form-item>
              <el-form-item label="负责人">
                <el-input v-model="form.checkUser" clearable></el-input>
              </el-form-item>
              <el-form-item label="检查日期">
                <el-date-picker v-model="form.checkTime" class="!w-full" value-format="YYYY-MM-DD"></el-date-picker>
              </el-form-item>
            </template>
            <el-form-item :class="{'empty-form-item' : form.fileList.length === 0}">
              <template #label>
                <div class="flex items-center gap-2 upload">
                  <span>上传图片</span>
                  <el-upload
                    action="/wbe/sp/xiasan/uploadFile.do"
                    accept="image/*"
                    :data="handleGetUploadData"
                    :show-file-list="false"
                    :on-progress = "handleFileUploadProgress"
                    :on-success="handleFileUploadSuccess"
                  >
                    <ElIcon class="cursor-pointer">
                      <CirclePlus size="18"/>
                    </ElIcon>
                  </el-upload>
                </div>
              </template>
              <ViewerComponentsUploadPicture :form="form"
                                             @remove-picture="handleRemovePicture"></ViewerComponentsUploadPicture>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" class="w-full" @click="handlePublish">发布</el-button>
            </el-form-item>
          </template>
        </section>
      </el-form>
    </el-dialog>
  </client-only>
</template>

<script lang="ts" setup>
import {useAppStore} from "~/lib/core/helpers/pinia";
import {useActiveUser} from "~/lib/auth/composables/activeUser";
import {ElTag, ElAvatar, ElDatePicker, UploadFile, UploadFiles} from 'element-plus'
import {cloneDeep, isEmpty} from 'lodash-es'
import {FetchService} from "~/lib/server/fetch/service";
import dayjs from "dayjs";
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime); // 相对时间

const emits = defineEmits(['success'])
const appStore = useAppStore()
const fetchService = new FetchService();
const {activeUser} = useActiveUser()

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
  checkStatus: '1',
  taskStatus: '1',
  detail: '',
  checkUser: '',
  problemStatus: '',
  problemStatusLabel: '',
}
const formRef = ref()
const form = ref(initForm);

const rules = ref({})

const select: any = ref({
  checkStatus: [
    {label: '合格', value: '1'},
    {label: '不合格', value: '2'},
  ],
  taskStatus: [
    {label: '待处理', value: '1'},
    {label: '已处理', value: '2'},
  ],
  checkUser: [
    {label: '张三', value: '1'},
    {label: '李四', value: '2'},
  ],
})

const handleGetLastTimeStr = (time: string) => {
  if (time) {
    return dayjs(new Date(time)).fromNow().replace(' ', '');
  }
  return dayjs(new Date()).format('YYYY-MM-DD HH:mm');
}

const handleGetSelectLabelByValue = (selectData: any, value: any, isMulti: boolean = false) => {
  return isMulti ?
    selectData.filter((item: any) => value.includes(item.value)).map((item: any) => item.label).join(',') :
    selectData.find((item: any) => item.value === value)?.label ?? ''
}

const handleGetUploadData = async () => {
  const {data: commitId} = await appStore.getResourceId()
  const {objectId} = unref(form)
  return {
    objectId,
    branchId: appStore.modelId,
    streamId: appStore.projectId,
    commitId,
    modifyUser: activeUser.value.name
  }
}

const handleRemovePicture = async (file) => {
  const params = {
    id: file.id
  }
  const {success} = await fetchService.bodyPost('/sp/xiasan/deleteFile.do', params) as any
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
    const {success, data} = await fetchService.get('/sp/xiasan/getXiaSanPicList.do', params) as any

    let fileList = data
    const {
      public: { apiOrigin, IS_SSL }
    } = useRuntimeConfig()

    if(IS_SSL){
      fileList = data.map((item:any) => {
        const origin = new URL(item.url).origin;
        debugger;
        item.url.replace(origin,apiOrigin)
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

const handleFileUploadProgress = () => {
  dialog.value = {
    ...unref(dialog),
    loading : true
  }
}

const handleFileUploadSuccess = (response: any, uploadFile: UploadFile, uploadFiles: UploadFiles) => {
  try {
    if (response.success) {
      ElMessage.success('上传成功')
      handleGetUploadList()
    }
  }finally {
    dialog.value = {
      ...unref(dialog),
      loading : false
    }
  }
}

const handlePublish = async () => {
  const {checkUser, checkStatus, problemStatus} = unref(form)
  if (checkStatus === '2' && isEmpty(checkUser)) {  // 状态为不合格
    return ElMessage.warning('负责人不能为空')
  }
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true,
    }
    const params = {
      ...await handleGetUploadData(),
      ...unref(form),
      checkUser: checkUser?.split(',').filter(Boolean)
    }
    if (problemStatus === '3') {     //待检查
      const {success, data} = await fetchService.post('/sp/xiasan/addXiaSanShot.do', params) as any
      if (success) {
        ElMessage.success('发布成功')
        emits('success')
      }
    } else {
      //更新
      const {success, data} = await fetchService.post('/sp/xiasan/updateXiaSanShot.do', params) as any
      if (success) {
        ElMessage.success('发布成功')
        dialog.value = {
          ...unref(dialog),
          visible: false,
          loading: false,
        }
        emits('success')
      }
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      visible: false,
      loading: false,
    }
  }

}

const handleOpen = async (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    isEdit: false,
    loading: true,
  }
  form.value = {
    ...unref(form),
    ...(row ?? {})
  }
  if (row.problemStatus === '3') {      //待检查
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
      const {success, data} = await fetchService.get('/sp/xiasan/xiaSanShotSearchFilter.do', params) as any
      if (success) {
        const [{
          checkTime,
          checkStatus,
          taskStatus,
          detail,
          checkUser,
          modifyTime: closeTime,
          id
        }] = data
        form.value = {
          ...unref(form),
          checkTime,
          closeTime,
          checkStatus,
          taskStatus,
          detail,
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
  margin-left: 20px !important;
  padding: 0 !important;
  min-width: 300px;

  .preview {
    height: 96px;

    .image {
      background-color: #9e9e9e;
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
