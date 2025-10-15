<template>
  <div class="list-view w-full h-full">
    <Filter ref="filterRef" @filter-change="handleGetList" />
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
              <div class="name-cell">
                <template v-if="row.fileType === 'model'">
                  <ElImage
                    v-if="row.previewUrl"
                    :src="handleGetImageUrl(row.previewUrl)"
                    class="w-[36px] h-[36px] !flex items-center"
                  >
                    <template #error>
                      <img
                        src="~~/assets/images/model-empty.png"
                        alt=""
                        class="h-[36px]"
                      />
                    </template>
                  </ElImage>
                  <img
                    v-else
                    src="~~/assets/images/model-empty.png"
                    alt=""
                    class="h-[36px]"
                  />
                  <span>{{ `${row.name}.rvt` }}</span>
                </template>
                <template v-else>
                  <svg class="icon" aria-hidden="true">
                    <use :xlink:href="icons[getSuffixName(row.name)]"></use>
                  </svg>
                  <span>{{ row.name }}</span>
                </template>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="版本" prop="version" width="100"></ElTableColumn>
          <ElTableColumn label="文件类型" prop="fileType" width="140">
            <template #default="{ row }">
              <span>{{ getFileType(row.fileType) }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="上传时间" prop="modifyTime" width="170"></ElTableColumn>
          <ElTableColumn label="上传人" prop="modifyUser" width="160"></ElTableColumn>
          <ElTableColumn width="280" label="操作">
            <template #default="scope">
              <ElButton
                type="primary"
                link
                :disabled="['model'].includes(scope.row.fileType)"
                @click="handleRelation(scope.row)"
              >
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
              <ElButton
                type="primary"
                link
                :disabled="['model'].includes(scope.row.fileType)"
                @click="handleDownloadFile(scope.row)"
              >
                <span class="flex items-center gap-1">
                  <i class="iconfont icon-xiazai align-middle"></i>
                  <span>下载</span>
                </span>
              </ElButton>
              <ElButton
                type="danger"
                link
                :disabled="['model'].includes(scope.row.fileType)"
                @click="handleDelete(scope.row)"
              >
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
    <ProjectPageListViewRename
      ref="renameRef"
      v-bind="$attrs"
      @success="handleRenameSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import Filter from './listView/Filter.vue'
import { deleteDwg } from '~/lib/auth/services/model'
import { FetchService } from '~/lib/server/fetch/service'
import { useDeleteModel } from '~/lib/projects/composables/modelManagement'
import { useMixpanel } from '~/lib/core/composables/mp'

const {
  public: { SMARTLINK_FILE_DOWNLOAD_PREFIX }
} = useRuntimeConfig()

const fetchService = new FetchService()

const deleteModel = useDeleteModel()
const mp = useMixpanel()

const filterRef = ref()
const table = ref({
  data: [],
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
  if (['drawing', 'file'].includes(row.fileType)) {
    dialog.value = {
      ...unref(dialog),
      id: row.id,
      open: true,
      objectId: row.objId || [],
      isDwg: 'drawing' === row.fileType
    }
  }
}

const handleRename = (row: any) => {
  renameRef.value.handleOpen(row)
}

const handleGetImageUrl = (url) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return url
}

const handleDeleteDrawing = async (row) => {
  const params = {
    mapId: row.mapId,
    projectId: useRoute().params.id
  }
  const { success, msg } = (await deleteDwg(params)) as any
  if (success) {
    ElMessage.success('操作成功')
    await handleGetList()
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
    await handleGetList()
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
  await handleGetList()
}

const handleDownloadFile = (row: any) => {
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
    const { fileType } = row
    const commandActionMap = {
      model: handleDeleteModel,
      drawing: handleDeleteDrawing,
      file: handleDeleteFile
    }
    commandActionMap[fileType]?.(row)
  })
}

const handleRenameSuccess = () => {
  handleGetList()
}

const handleGetList = async (name = '') => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }

    const streamId = useRoute().params.id
    const { form, select } = filterRef.value
    const { type, subtype } = form
    const normalizedSubtype = subtype || 'ALL'
    const params = {
      ...form,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      type: type?.join(',') || select.type.map((item: any) => item.value).join(','),
      subtype: normalizedSubtype,
      name
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    if (!['ALL', 'FD', 'GA', 'OTHERS'].includes(normalizedSubtype)) {
      params.subtype = 'FD'
      params.fdKey = subtype
    }

    const { success, msg, data } = (await fetchService.get(
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      `/bff/psql/files/list/${streamId}`,
      params
    )) as any
    if (success) {
      table.value = {
        ...unref(table),
        data: data?.items
      }
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    table.value = {
      ...unref(table),
      loading: false
    }
  }
}

onMounted(() => {
  handleGetList()
})

defineExpose({
  handleGetList
})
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
      :deep .el-image {
        &__inner {
          width: 90%;
          height: auto;
        }
      }
    }
  }
}
</style>
