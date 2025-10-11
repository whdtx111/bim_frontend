<template>
  <div class="list-view w-full h-full">
    <Filter />
    <ElAutoResizer class="table">
      <template #default="{ height }">
        <ElTable
          v-loading="table.loading"
          :data="table.data"
          class="w-full"
          :height="height"
          border
          show-overflow-tooltip
        >
          <ElTableColumn type="selection" align="center"></ElTableColumn>
          <ElTableColumn label="文件名" prop="name">
            <template #default="{ row }">
              <div class="name-cell" v-if="row.name">
                <svg class="icon" aria-hidden="true">
                  <use :xlink:href="icons[getSuffixName(row.name)]"></use>
                </svg>
                <span>{{ row.name }}</span>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="版本" prop="version" width="100"></ElTableColumn>
          <ElTableColumn label="文件类型" prop="type" width="140">
            <template #default="{ row }">
              <span>{{ getFileType(row.type) }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="上传时间" prop="modifyTime" width="170"></ElTableColumn>
          <ElTableColumn label="上传人" prop="modifyUser" width="160"></ElTableColumn>
          <ElTableColumn width="280" label="操作">
            <template #default="scope">
              <ElButton type="primary" link @click="handleRelation(scope.row)">
                <span class="flex items-center gap-1">
                  <i class="iconfont icon-guanlian"></i>
                  <span>关联</span>
                </span>
              </ElButton>
              <ElButton type="primary" link @click="handleRename(scope.row)">
                <span class="flex items-center gap-1">
                  <i class="iconfont icon-zhongmingming align-middle"></i>
                  <span>重命名</span>
                </span>
              </ElButton>
              <ElButton type="primary" link @click="handleDownloadFile(scope.row)">
                <span class="flex items-center gap-1">
                  <i class="iconfont icon-xiazai align-middle"></i>
                  <span>下载</span>
                </span>
              </ElButton>
              <ElButton type="danger" link @click="handleDelete(scope.row)">
                <span class="flex items-center gap-1">
                  <i class="iconfont icon-shanchu align-middle"></i>
                  <span>删除</span>
                </span>
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </template>
    </ElAutoResizer>

    <ProjectPageRelationDialog
      :id="dialog.id"
      v-model:open="dialog.open"
      :is-dwg="dialog.isDwg"
      :object-id="dialog.objectId || []"
      v-bind="$attrs"
    />
    <ProjectPageListViewRename ref="renameRef" v-bind="$attrs" />
  </div>
</template>

<script lang="ts" setup>
import Filter from './listView/Filter.vue'
import { deleteDwg } from '~/lib/auth/services/model'
import { FetchService } from '~/lib/server/fetch/service'
import { useDeleteModel } from '~/lib/projects/composables/modelManagement'
import { useMixpanel } from '~/lib/core/composables/mp'

const fetchService = new FetchService()

const deleteModel = useDeleteModel()
const mp = useMixpanel()

const table = ref({
  data: [
    /* {
      name: '924-图纸 - SE-082204 - TYPICAL CONNECTION DETAILS (HORIZONTALJOINTS).dwg',
      id: '7220c853-1880-4c4f-a621-a641523362d7',
      type: 'drawing',
      modifyTime: '2025-09-25T05:55:17.041Z',
      mapId: 'c4095c51b219',
      objectId: [],
      url: 'http://localhost:8082/dwg-files/upload/20250925/1163c4956f8a4543027d805ab98c52d7.dwg'
    },
    {
      createUser: -1,
      createTime: '',
      updateUser: -1,
      updateTime: '',
      status: 0,
      isDeleted: -1,
      id: '83da77f1-e5b9-4471-8140-58e03526931c',
      objectId: [],
      streamId: 'd193d3ceb6',
      name: '现场安装bom.xlsx',
      type: 'file',
      fileUrl:
        'http://localhost:8082/stream-files-uploads/upload/20250924/5bb48bf644d7cebf6476f1fb7ce50ddf.xlsx',
      size: '131941',
      modifyUser: '黎晖测试',
      modifyTime: '2025-09-24 14:46:44'
    }*/
  ],
  loading: false
})

const dialog = ref({
  id: '',
  open: false,
  objectId: [],
  isDwg: true
})

const renameRef = ref()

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

const getFileType = (type: string) => {
  const fileTypeMap = {
    model: '模型文件',
    drawing: '图纸文件',
    file: '文档文件'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return fileTypeMap[type] || ''
}

const handleRelation = (row: any) => {
  if (['drawing', 'file'].includes(row.type)) {
    dialog.value = {
      ...unref(dialog),
      id: row.id,
      open: true,
      objectId: row.objId || [],
      isDwg: 'drawing' === row.type
    }
  }
}

const handleRename = (row: any) => {
  renameRef.value.handleOpen(row)
}

const handleDeleteDrawing = async (row) => {
  const params = {
    mapId: row.mapId,
    projectId: useRoute().params.id
  }
  const { success, msg } = (await deleteDwg(params)) as any
  if (success) {
    ElMessage.success('操作成功')
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}

const handleDeleteFile = async (row) => {
  const params = {
    id: row.id
  }
  const { success, msg } = (await fetchService.urlPost(
    '/sp/modelMain/deleteStreamFiles.do',
    params
  )) as any
  if (success) {
    ElMessage.success('操作成功')
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}
const handleDeleteModel = async (row) => {
  const params = {
    id: row.mapId,
    projectId: useRoute().params.id
  }
  const deleted = await deleteModel(params)
  mp.track('Branch Action', { type: 'action', name: 'delete' })
}

const handleDownloadFile = (row: any) => {
  const {
    public: { SMARTLINK_FILE_DOWNLOAD_PREFIX }
  } = useRuntimeConfig()
  const url = row.fileUrl || row.url
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const origin = new URL(url).origin
  const href = url.replace(origin, location.origin + SMARTLINK_FILE_DOWNLOAD_PREFIX)
  location.href = href
}

const handleDelete = (row: any) => {
  ElMessageBox({
    title: '删除',
    message: h('p', null, [
      h('span', null, '是否确认删除'),
      h(
        'span',
        {
          style: {
            color: 'red',
            padding: '0 4px'
          }
        },
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        row.name
      ),
      h('span', null, '?')
    ]),
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
    buttonSize: 'default',
    draggable: true
  }).then(() => {
    const { type } = row
    const commandActionMap = {
      model: handleDeleteModel,
      drawing: handleDeleteDrawing,
      file: handleDeleteFile
    }
    commandActionMap[type]?.(row)
  })
}
</script>

<style scoped lang="scss">
.list-view {
  .table {
    height: calc(100% - 48px - 20px) !important;
    .name-cell {
      display: inline-flex;
      gap: 2px;
      align-items: center;
      > .icon {
        display: inline-block;
        width: 36px;
        height: 36px;
      }
    }
  }
}
</style>
