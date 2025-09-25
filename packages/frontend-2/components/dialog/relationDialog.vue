<template>
  <LayoutDialog v-model:open="open">
    <div class="flex flex-col space-y-4">
      <div class="h4 text-foreground">关联模型</div>
    </div>
    <ElForm class="mt-3 flex justify-end">
      <ElFormItem>
        <ElInput v-model="search" style="width: 120px" placeholder="搜索" />
      </ElFormItem>
    </ElForm>
    <!-- <CommonLoadingBar :loading="showLoadingBar" /> -->
    <ElScrollbar>
      <div
        v-if="items?.length"
        class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[650px] p-5"
      >
        <ProjectPageModelsCard
          v-for="(item, i) in items"
          :key="item.id"
          :model="item"
          :project="project"
          :show-actions="showActions"
          :show-versions="showVersions"
          :disable-default-link="disableDefaultLinks"
          :style="`z-index: ${items.length - i};`"
          @click="(ev: Event) => handleFileRelation(ev, item)"
        />
      </div>
      <div v-else>
        <el-empty description="没有找到合适的模型" />
      </div>
    </ElScrollbar>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { debounce } from 'lodash-es'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import {
  projectPageQuery,
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import { FetchService } from '~~/lib/server/fetch/service'
// import { oneDwgByMap } from '~~/lib/auth/services/model' // 移除不再使用的导入

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'bind', val: boolean): void
}>()

const props = defineProps<{
  open: boolean
  dwgId?: string
  objectId?: string[]
}>()

const { project, resourceItems } = useInjectedViewerLoadedResources()
const route = useRoute()
const router = useRouter()
const { $eventBus } = useNuxtApp()
const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: String(route.params.id) }
  }
)
const fetchService = new FetchService()

const search = ref('')
const showLoadingBar = ref(false)
const modelId = ref('')

const open = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const items = computed(() => {
  const searchValue = search.value.trim()
  if (searchValue === '') {
    return baseResult.value?.project.models.items
  } else {
    return baseResult.value?.project.models.items.filter((item: any) =>
      item.name.includes(searchValue)
    )
  }
})

const fileId = computed(() => route.params.fileId)
const linkUrl = computed(() =>
  route.params.mapId
    ? `/dacp/${String(route.params.id)}/models/${modelId.value}/dwg/${String(route.params.mapId)}`
    : `/dacp/${String(route.params.id)}/models/${modelId.value}/files/${String(fileId.value)}`
)

const handleFileRelation = async (ev: Event, model: any) => {
  const { id } = model
  let url, objId
  const isDwg = isPenultimateDwg(route.path)
  if (isDwg) {
    url = '/sp/dwg/linkObjects.do'
    // 使用传入的 dwgId，避免重复请求
    objId = props.dwgId || route.params.mapId
  } else {
    url = '/sp/modelMain/linkObjects.do'
    objId = fileId.value
  }
  modelId.value = id
  
  try {
    const res: any = await fetchService.bodyPost(url, { id: objId, objectId: [id] })
    
    if (res.code === 200) {
      // 如果是 DWG 关联，清除 Redis 缓存并刷新列表
      if (isDwg) {
        const streamId = route.params.id
        await fetchService.delete(`/bff/psql/drawings/cache/${streamId}`)
        // 触发图纸列表刷新，保持当前过滤器设置
        ;($eventBus as any).emit('dacp-drawing-refresh')
      }
      router.push(linkUrl.value)
      open.value = false
      emit('bind', true)
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务错误，请联系网站管理员'
      })
    }
  } catch (error) {
    ElMessage({
      type: 'error',
      message: '服务错误，请联系网站管理员'
    })
  }
}

const isPenultimateDwg = (url: string) => {
  const parts = url.split('/')
  // 清除数组中的空字符串元素
  const filteredParts = parts.filter((part) => part !== '')
  // 判断倒数第二个元素是否是 'dwg'
  if (filteredParts.length > 1 && filteredParts[filteredParts.length - 2] === 'dwg') {
    return true
  }
  return false
}
</script>

<style lang="scss" scoped>
:deep() {
  .el-input__wrapper {
    background-color: rgba(252, 252, 252, 1);
  }
}
</style>
