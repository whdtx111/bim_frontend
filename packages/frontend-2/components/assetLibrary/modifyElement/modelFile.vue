<template>
  <div class="file-upload">
    <section>
      <CommonTitle title="上传模型文件" />
      <ElUpload
        class="mt-3"
        ref="uploadRef"
        drag
        accept=".rvt,.ifc,rfa,"
        :auto-upload="false"
        :http-request="handleFilesUpload"
      >
        <ElIcon class="el-icon--upload" size="64">
          <UploadFilled />
        </ElIcon>
        <div class="el-upload__text title">
          点击
          <em>上传</em>
          或拖拽文件到此区域上传
        </div>
        <span class="tips">支持Rvt、IFC等格式，可上传多个文件</span>
      </ElUpload>
    </section>
    <section class="uploaded">
      <CommonTitle title="已上传" class="mb-4" />
      <div v-for="item in upload.fileList" :key="item.id" class="uploaded-item">
        <div class="flex justify-between mb-3">
          <div class="file-name">
            <svg class="icon pr-1" aria-hidden="true">
              <use :xlink:href="icons[getSuffixName(item.fileName)]"></use>
            </svg>
            <span>{{ item.fileName }}</span>
          </div>
          <div class="file-status">已上传</div>
        </div>
        <div>
          <ElTable :data="[item]" size="default" border>
            <ElTableColumn type="index" label="编号" width="80" />
            <ElTableColumn label="类型" prop="fileType" />
            <ElTableColumn label="名称" prop="name">
              <template #default="scope">
                <ElInput
                  v-model="scope.row.name"
                  placeholder="请输入名称"
                  clearable
                ></ElInput>
              </template>
            </ElTableColumn>
            <ElTableColumn label="软件" prop="software">
              <template #default="scope">
                <ElSelect
                  v-model="scope.row.software"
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
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElIcon, ElTableColumn } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()
const appStore = useAppStore()
const upload = ref({
  fileList: [
    {
      id: '1',
      fileName: '水泥搅拌桩构件.rvt',
      name: '',
      fileType: '3D模型',
      software: '',
      lod: '200',
      fileSize: '702.15'
    },
    {
      id: '2',
      fileName: '水泥搅拌桩构件.rvt',
      name: '',
      fileType: '3D模型',
      software: '',
      lod: '300',
      fileSize: '600'
    }
  ]
})

const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})

const icons: { [propName: string]: string } = {
  Excel: '#icon-file-xls',
  DWG: '#icon-file-dwg',
  PDF: '#icon-file-pdf',
  DOC: '#icon-file-doc',
  PPT: '#icon-file-ppt',
  Folder: '#icon-a-wenjianjia1',
  Rvt: '#icon-file-rvt'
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
    case 'rvt':
    case 'rfa':
      return 'Rvt'
    default:
      return 'Folder'
  }
}

const getSuffixName = (name: string) =>
  getFileIcon(name.match(/(?<=\.)([^.]*?)$/g)?.[0] || '')

const handleFilesUpload = async (file: any) => {
  const formData = new FormData()
  formData.append('files', file.file)
  fetch('/wbe/sp/modelMain/uploadFiles.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
    }
  })
}

const handleDeleteFile = ({ row }) => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      ...row
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/revit/deleteLibparameters.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}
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
