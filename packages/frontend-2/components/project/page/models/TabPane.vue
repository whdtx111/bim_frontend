<template>
  <div class="page-tabpane">
    <ElTable
      :data="tableData"
      height="360"
      style="width: 100%"
      class="pb-3"
      :header-cell-style="{ backgroundColor: '#f5f7fa' }"
      empty-text="暂无文件上传"
    >
      <template #empty>
        <ElEmpty description="还没有文件上传" class="empty">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" />
          </template>
        </ElEmpty>
      </template>
      <ElTableColumn prop="name" width="180">
        <template #header>
          <span class="pl-2">名称</span>
        </template>
        <template #default="scope">
          <div class="flex flex-row flex-nowrap items-center">
            <svg class="icon px-1" aria-hidden="true" style="font-size: 30px">
              <use :xlink:href="icons[scope.row.icon]"></use>
            </svg>
            <span
              class="text-black truncate inline-block w-full"
              :title="scope.row.name"
            >
              {{ scope.row.name }}
            </span>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="size" label="大小" />
      <ElTableColumn prop="updatedAt" label="更新时间" width="150" />
      <ElTableColumn label="操作">
        <template #default="scope">
          <span class="text-primary cursor-pointer" @click="handleRoute(scope.row.url)">
            查看
          </span>
          <span
            class="text-primary cursor-pointer pl-2"
            @click="handleDownload(scope.row.fileUrl, scope.row.fileName)"
          >
            下载
          </span>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>
<script setup lang="ts">
import { FaceSmileIcon } from '@heroicons/vue/20/solid'
import dayjs from 'dayjs'
import { FetchService, replaceMinioUrls } from '~~/lib/server/fetch/service'
import { dwgList } from '~~/lib/auth/services/model'

const props = defineProps<{
  model: any
  project: any
  type?: string
}>()

const templateRoute = (projectId: string, resourceIdString: string, fileId: string) =>
  `/dacp/${projectId}/models/${encodeURIComponent(resourceIdString)}/files/${fileId}`

const dwgRoute = (projectId: string, resourceIdString: string, mapId: string) =>
  `/dacp/${projectId}/models/${encodeURIComponent(resourceIdString)}/dwg/${mapId}`

interface FileManager {
  id: number
  name: string
  type: 'Excel' | 'DWG' | 'PDF' | 'Folder' | ''
  size: string
  updatedAt: string
  url: string
  downloadUrl: string
}

type FileType = 'drawing' | 'file' | ''

const route = useRoute()
const router = useRouter()
const fetchService = new FetchService()

const tableData = ref<FileManager[]>()

const modelId = computed(() => props.model.id as string)
const projectId = computed(() => route.params.id as string)
const type = computed(() => (props.type as FileType) || '')
console.log('type:', type)

const icons: { [propName: string]: string } = {
  Excel: '#icon-file-xls',
  DWG: '#icon-file-dwg',
  PDF: '#icon-file-pdf',
  DOC: '#icon-file-doc',
  PPT: '#icon-file-ppt',
  Folder: '#icon-a-wenjianjia1'
}

watch(
  () => props.model.id,
  (newModelId, oldModelId) => {
    if (newModelId !== oldModelId) {
      init()
    }
  }
)

const init = () => {
  const url =
    type.value === ''
      ? '/sp/modelMain/getAllStreamFiles.do'
      : '/sp/modelMain/getStreamFiles.do'

  const params: any = { streamId: projectId.value }
  if (type.value) {
    params.type = type.value
  }
  fetchService.get(url, params).then(async (res: any) => {
    if (res.code === 200) {
      replaceMinioUrls(res.data)
      const dwgRes = await dwgList({ projectId: props.project.id })
      if (dwgRes.code === 200) {
        for (const dwg of dwgRes.data) {
          if (dwg.objectId && dwg.objectId.length > 0) {
            if (dwg.objectId.includes(modelId.value)) {
              res.data.push({
                name: dwg.name,
                mapId: dwg.mapId,
                size: 0,
                modifyTime: dwg.modifyTime,
                id: dwg.id,
                objectId: dwg.objectId
              })
            }
          }
        }
      }
      tableData.value = res.data
        .filter((x: any) => {
          if (x.objectId && x.objectId.length > 0) {
            if (x.objectId.includes(modelId.value)) {
              return true
            }
          }
          return false
        })
        .map((item: any) => {
          if (item.mapId && type.value !== 'file') {
            const fileId = item.id
            const data = { ...item }
            const newRoute = dwgRoute(projectId.value, modelId.value, item.mapId)
            data.url = newRoute
            data.name = item.name.replace(/\.[^.]*?$/, '')
            data.fileName = item.name
            data.download = ''
            data.size = '--'
            data.updatedAt = dayjs(new Date(item.modifyTime).valueOf()).format(
              'YYYY/MM/DD HH:MM'
            )
            const suffixName = item.name.match(/(?<=\.)([^.]*?)$/g)?.[0] || ''
            data.icon = getFileIcon(suffixName)
            return data
          } else {
            const fileId = item.id
            const data = { ...item }
            const newRoute = templateRoute(projectId.value, modelId.value, fileId)
            data.url = newRoute
            data.name = item.name.replace(/\.[^.]*?$/, '')
            data.fileName = item.name
            data.download = item.fileUrl
            data.size = (item.size / 1024 / 1024).toFixed(2) + 'M'
            data.updatedAt = dayjs(new Date(item.modifyTime).valueOf()).format(
              'YYYY/MM/DD HH:MM'
            )
            const suffixName = item.name.match(/(?<=\.)([^.]*?)$/g)?.[0] || ''
            data.icon = getFileIcon(suffixName)
            return data
          }
        })
    }
  })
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
    default:
      return 'Folder'
  }
}

const handleRoute = (path = '') => {
  router.push(path)
}

const handleDownload = (url: string, fileName = '') => {
  const a = document.createElement('a')
  a.style.display = 'none' // 创建一个隐藏的a标签
  a.download = fileName
  a.href = url
  document.body.appendChild(a)
  a.click() // 触发a标签的click事件
  document.body.removeChild(a)
}

onMounted(() => {
  init()
})
</script>
<style scoped>
.page-tabpane {
  width: 100%;
  padding-top: 5px;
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
