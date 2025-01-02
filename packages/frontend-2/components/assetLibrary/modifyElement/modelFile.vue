<template>
  <div class="file-upload">
    <section>
      <CommonTitle title="上传模型文件" />
      <ElUpload
        class="mt-3"
        ref="uploadRef"
        drag
        accept=".3dm,.ifc,.rfa,"
        action="/wbe/sp/elementLibrary/uploadFile.do"
        v-model:file-list="upload.uploadFileList"
        :data="upload.data"
        name="file"
        multiple
        :show-file-list="false"
        v-loading="upload.loading"
        :on-progress="handleUploadProgress"
        :on-success="handleUploadSuccess"
      >
        <ElIcon class="el-icon--upload" size="64">
          <UploadFilled />
        </ElIcon>
        <div class="el-upload__text title">
          点击
          <em>上传</em>
          或拖拽文件到此区域上传
        </div>
        <span class="tips">支持3DM、IFC、RFA等格式，可上传多个文件</span>
      </ElUpload>
    </section>
    <section class="uploaded text-center mt-3">
      <CommonTitle title="已上传" class="mb-4" />
      <template v-if="data.fileList?.length">
        <div v-for="item in data.fileList" :key="item.id" class="uploaded-item">
          <div class="flex justify-between mb-3">
            <div class="file-name">
              <svg class="icon pr-1" aria-hidden="true">
                <use :xlink:href="icons[getSuffixName(item.name)]"></use>
              </svg>
              <span>{{ item.name }}</span>
            </div>
            <div class="file-status">已上传</div>
          </div>
          <div>
            <ElTable :data="[item]" size="default">
              <ElTableColumn type="index" label="编号" width="80" />
              <ElTableColumn label="名称" prop="name">
                <template #header="{ column }">
                  <span>{{ column.label }}</span>
                  <span class="text-red-500 pl-1">*</span>
                </template>
                <template #default="scope">
                  <ElInput
                    v-model="scope.row.fileName"
                    placeholder="请输入名称"
                    clearable
                  ></ElInput>
                </template>
              </ElTableColumn>
              <ElTableColumn label="软件" prop="system">
                <template #default="scope">
                  <ElSelect
                    v-model="scope.row.system"
                    placeholder="选择软件"
                    clearable
                    filterable
                  >
                    <ElOption
                      v-for="{ value, label } in select.software"
                      :key="value"
                      :label="label"
                      :value="value"
                    />
                  </ElSelect>
                </template>
              </ElTableColumn>
              <ElTableColumn label="LOD" prop="lod">
                <template #header="{ column }">
                  <span>{{ column.label }}</span>
                  <span class="text-red-500 pl-1">*</span>
                </template>
                <template #default="scope">
                  <ElSelect
                    v-model="scope.row.lod"
                    placeholder="选择LOD"
                    clearable
                    filterable
                  >
                    <ElOption
                      v-for="{ value, label } in select.lod"
                      :key="value"
                      :label="label"
                      :value="value"
                    />
                  </ElSelect>
                </template>
              </ElTableColumn>
              <ElTableColumn label="文件大小" prop="fileSize">
                <template #default="scope">
                  <span>{{ `${scope.row.fileSize}KB` }}</span>
                </template>
              </ElTableColumn>
              <ElTableColumn label="操作" prop="operate">
                <template #default="scope">
                  <ElButton type="text" class="!px-0" @click="handleDeleteFile(scope)">
                    删除
                  </ElButton>
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
        </div>
      </template>
      <template v-else>
        <ElImage :src="FolderEmpty" class="w-[160px] mt-6" />
        <div>暂无上传文件列表</div>
      </template>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElIcon, ElTableColumn } from 'element-plus'
import { ElLoading } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { FetchService } from '~/lib/server/fetch/service'
import { useDict } from '~/lib/common/helpers/dict'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import FolderEmpty from '~/assets/images/folder-empty.png'

const { activeUser } = useActiveUser()

const emits = defineEmits(['success'])
const props: any = defineProps({
  data: {
    type: Object
  },
  id: {
    type: String
  }
})
const fetchService = new FetchService()
const appStore = useAppStore()

const uploadRef = ref()
const upload: any = ref({
  uploadFileList: [],
  fileList: [],
  loading: false,
  data: async () => {
    return {
      modifyUser: activeUser.value.name,
      pid: props.id
    }
  }
})
const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    software: useDict().software
  }
})

const icons: { [propName: string]: string } = {
  Excel: '#icon-file-xls',
  DWG: '#icon-file-dwg',
  PDF: '#icon-file-pdf',
  DOC: '#icon-file-doc',
  PPT: '#icon-file-ppt',
  Folder: '#icon-a-wenjianjia1',
  Rvt: '#icon-file-rvt',
  Ifc: '#icon-file-ifc',
  '3dm': '#icon-file-3dm'
}

const getFileIcon = (suffix = '') => {
  switch (suffix) {
    case 'xls':
    case 'xlsx':
      return 'Excel'
    case 'doc':
    case 'docx':
      return 'DOC'
    case 'ppt':
    case 'pptx':
      return 'PPT'
    case 'dwg':
      return 'DWG'
    case 'pdf':
      return 'PDF'
    case 'ifc':
      return 'Ifc'
    case 'rvt':
    case 'rfa':
      return 'Rvt'
    case '3dm':
      return '3dm'
    default:
      return 'Folder'
  }
}

const getSuffixName = (name: string) =>
  getFileIcon(name.match(/(?<=\.)([^.]*?)$/g)?.[0] || '')

const handleUploadProgress = () => {
  upload.value = {
    ...unref(upload),
    loading: true
  }
}
const handleUploadSuccess = (response: any) => {
  if (response.success) {
    emits('success')
    ElMessage.closeAll()
    ElMessage({
      type: 'success',
      message: '文件上传成功'
    })
  }
  upload.value = {
    ...unref(upload),
    loading: false
  }
}

const handleDeleteFile = ({ row: { id } }) => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      id
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/elementLibrary/deleteFile.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
      emits('success')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleValidateTableFile = () => {
  const { fileList } = props.data
  if (fileList.length && fileList.some((item: any) => !item.fileName)) {
    ElMessage.warning('文件名称不能为空')
    return false
  }
  if (fileList.length && fileList.some((item: any) => !item.lod)) {
    ElMessage.warning('lod级别不能为空')
    return false
  }
  if (
    fileList.length &&
    [...new Set(fileList.map((item: any) => item.lod))].length !== fileList.length
  ) {
    ElMessage.warning('文件列表lod级别不能相同')
    return false
  }
  return true
}

defineExpose({
  handleValidateTableFile
})
</script>

<style scoped lang="scss">
.file-upload {
  :deep .el-upload {
    &-dragger {
      background-color: #f7f8fa;
    }
    .el-upload__text {
      font-size: 16px;
    }
    .tips {
      font-size: 14px;
      color: #999999;
    }
  }
  .uploaded {
    &-item {
      margin-top: 16px;
      .file-name {
        display: flex;
        align-items: center;
        font-size: 14px;
        svg {
          font-size: 28px;
        }
      }
      .file-status {
        color: #0c111d;
        font-size: 14px;
      }
    }
  }
}
</style>
