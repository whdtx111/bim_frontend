<template>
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
      ref="formRef"
      :model="form"
      class="w-full"
      label-position="top"
      size="default"
      :rules="rules"
    >
      <section class="preview p-3 flex" :style="{'background-color' : previewColor}">
        <div class="w-[95px] image mr-3">
          <PreviewImage :preview-url="appStore.modelInfo.previewUrl"/>
        </div>
        <div class="flex flex-1 flex-col justify-between preview-container">
          <div class="w-full flex justify-between preview-container-top">
            <span class="title">#7焊缝</span>
            <el-tag>
              <span :style="{color : previewColor}">{{ form.problemLabel }}</span>
            </el-tag>
          </div>
          <div class="flex items-center preview-container-bottom">
            <el-avatar :src="activeUser.avatar" :size="24"></el-avatar>
            <span class="pl-2 name">{{ activeUser.name }}</span>
          </div>
        </div>
      </section>
      <section class="content p-3">
        <!--        合格-->
        <template v-if="form.problemValue === '1'">
          <el-form-item label="检查日期">
            <span>{{ form.checkDate }}</span>
          </el-form-item>
          <el-form-item label="闭合日期">
            <span>{{ form.closeData }}</span>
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
                  :on-success="handleFileUploadSuccess"
                >
                  <ElIcon class="cursor-pointer">
                    <CirclePlus size="18"/>
                  </ElIcon>
                </el-upload>
              </div>
            </template>
            <ViewerComponentsUploadPicture :form="form" @remove-picture = "handleRemovePicture"></ViewerComponentsUploadPicture>
          </el-form-item>
        </template>

        <!--        不合格-->
        <template v-if="form.problemValue === '2'">
          <el-form-item label="检查状态">
            <el-radio-group v-if="dialog.isEdit" v-model="form.checkStatus">
              <el-radio v-for="{label,value} in select.checkStatus" :key="value" :label="label"
                        :value='value'></el-radio>
            </el-radio-group>
            <span v-else>{{ handleGetSelectLabelByValue(select.checkStatus, form.checkStatus) }}</span>
          </el-form-item>
          <template v-if="form.checkStatus === '2'">
            <el-form-item label="问题状态">
              <el-select v-if="dialog.isEdit" v-model="form.problemStatus" clearable filterable>
                <el-option v-for="{label,value} in select.problemStatus" :key="value" :label="label"
                           :value='value'></el-option>
              </el-select>
              <span v-else>{{ handleGetSelectLabelByValue(select.problemStatus, form.problemStatus) }}</span>
            </el-form-item>
            <el-form-item label="问题描述">
              <el-input v-if="dialog.isEdit" v-model="form.problemDescription" type="textarea" :rows="2"
                        clearable></el-input>
              <span v-else>{{ form.problemDescription }}</span>
            </el-form-item>
            <el-form-item label="负责人">
              <el-input v-if="dialog.isEdit" v-model="form.head" clearable></el-input>
              <span v-else>{{ form.head }}</span>
            </el-form-item>
            <el-form-item label="检查日期">
              <el-date-picker v-if="dialog.isEdit" v-model="form.checkDate" class="!w-full"></el-date-picker>
              <span v-else>{{ form.checkDate }}</span>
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
                  :on-success="handleFileUploadSuccess"
                >
                  <ElIcon class="cursor-pointer">
                    <CirclePlus size="18"/>
                  </ElIcon>
                </el-upload>
              </div>
            </template>
            <ViewerComponentsUploadPicture :form="form" @remove-picture = "handleRemovePicture"></ViewerComponentsUploadPicture>
          </el-form-item>

          <el-form-item v-if="dialog.isEdit">
            <el-button type="primary" class="w-full" @click="handlePublish">发布</el-button>
          </el-form-item>
        </template>

        <!--        待检查-->
        <template v-if="form.problemValue === '3'">
          <el-form-item label="检查状态">
            <el-radio-group v-model="form.checkStatus">
              <el-radio v-for="{label,value} in select.checkStatus" :key="value" :label="label"
                        :value='value'></el-radio>
            </el-radio-group>
          </el-form-item>
          <template v-if="form.checkStatus === '2'">
            <el-form-item label="问题状态">
              <el-select v-model="form.problemStatus" clearable filterable>
                <el-option v-for="{label,value} in select.problemStatus" :key="value" :label="label"
                           :value='value'></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="问题描述">
              <el-input v-model="form.problemDescription" type="textarea" :rows="2" clearable></el-input>
            </el-form-item>
            <el-form-item label="负责人">
              <el-input v-if="dialog.isEdit" v-model="form.head" clearable></el-input>
            </el-form-item>
            <el-form-item label="检查日期">
              <el-date-picker v-model="form.checkDate" class="!w-full"></el-date-picker>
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
                  :on-success="handleFileUploadSuccess"
                >
                  <ElIcon class="cursor-pointer">
                    <CirclePlus size="18"/>
                  </ElIcon>
                </el-upload>
              </div>
            </template>
            <ViewerComponentsUploadPicture :form="form" @remove-picture = "handleRemovePicture"></ViewerComponentsUploadPicture>
          </el-form-item>

          <el-form-item v-if="dialog.isEdit">
            <el-button type="primary" class="w-full" @click="handlePublish">发布</el-button>
          </el-form-item>
        </template>
      </section>
    </el-form>
  </el-dialog>
</template>

<script lang="ts" setup>
import {useAppStore} from "~/lib/core/helpers/pinia";
import {useActiveUser} from "~/lib/auth/composables/activeUser";
import {ElTag, ElAvatar, ElDatePicker,UploadFile,UploadFiles} from 'element-plus'
import {cloneDeep, isEmpty} from 'lodash-es'
import {FetchService} from "~/lib/server/fetch/service";

const appStore = useAppStore()
const fetchService = new FetchService();
const {activeUser} = useActiveUser()

const dialog = ref({
  visible: false,
  row: null,
  isEdit: false
})

const initForm = {
  checkDate: '2024-08-30',
  closeData: '2024-09-02',
  fileList: [],
  checkStatus: '1',
  problemStatus: '1',
  problemDescription: '',
  head: '',
}
const formRef = ref()
const form = ref(initForm);

const rules = ref({

})

const select: any = ref({
  checkStatus: [
    {label: '合格', value: '1'},
    {label: '不合格', value: '2'},
  ],
  problemStatus: [
    {label: '待处理', value: '1'},
    {label: '已处理', value: '2'},
  ],
  head: [
    {label: '张三', value: '1'},
    {label: '李四', value: '2'},
  ],
})

const handleGetSelectLabelByValue = (selectData: any, value: any, isMulti: boolean = false) => {
  return isMulti ?
    selectData.filter((item: any) => value.includes(item.value)).map((item: any) => item.label).join(',') :
    selectData.find((item: any) => item.value === value)?.label ?? ''
}

const handleGetUploadData = async () => {
  const {data: commitId} = await appStore.getResourceId()
  return {
    objectId: 'e7877f7d080591bb3a31f925b7ffdd28',
    branchId: appStore.modelId,
    streamId: appStore.projectId,
    commitId,
    modifyUser: activeUser.value.name
  }
}

const handleRemovePicture = async (file) => {
  const params = {
    id : file.id
  }
  const {success} = await fetchService.bodyPost('/sp/xiasan/deleteFile.do', params) as any
  if(success) {
    await handleGetUploadList()
  }
}

const handleGetUploadList = async () => {
  const params = await handleGetUploadData()
  const {success, data} = await fetchService.get('/sp/xiasan/getXiaSanPicList.do', params) as any
  if (success) {
    form.value = {
      ...unref(form),
      fileList: data ?? []
    }
  }
}

const handleFileUploadSuccess = (response: any, uploadFile: UploadFile, uploadFiles: UploadFiles) => {
  if(response.success){
    handleGetUploadList()
  }
}

const handlePublish = async () => {
  const {head,checkStatus} = unref(form)
  if(checkStatus === '2' && isEmpty(head)) {  // 状态为不合格
    return ElMessage.warning('负责人不能为空')
  }
}

const previewColor = computed(() => {
  const {problemValue} = unref(form) as any
  const bgColorMap: any = {
    1: '#3DE9C0',
    2: '#F5B13E',
    3: '#B1B1B1',
  }
  if (problemValue) {
    return bgColorMap[problemValue]
  }
  return {}
})
const handleOpen = (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    isEdit: false
  }
  form.value = {
    ...unref(form),
    ...(row ?? {})
  }
  if (row.problemValue === '3') {      //待检查
    dialog.value = {
      ...unref(dialog),
      visible: true,
      isEdit: true
    }
  }
  handleGetUploadList()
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
  margin-top: 80px !important;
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
          font-size: 24px;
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
      margin-bottom: 12px;
      &.empty-form-item{
        .el-form-item__content{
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
