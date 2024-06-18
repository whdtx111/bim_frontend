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
import { oneDwgByMap } from '~~/lib/auth/services/model'

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'bind', val: boolean): void
}>()

const props = defineProps<{
  open: boolean
}>()

const { project, resourceItems } = useInjectedViewerLoadedResources()
const route = useRoute()
const router = useRouter()
const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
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
    ? `/dacp/${route.params.id}/models/${modelId.value}/dwg/${route.params.mapId}`
    : `/dacp/${route.params.id}/models/${modelId.value}/files/${fileId.value}`
)

const handleFileRelation = async (ev: Event, model: any) => {
  const { id } = model
  let url, objId
  if (isPenultimateDwg(route.path)) {
    url = '/sp/dwg/linkObjects.do'
    //太傻逼了 那就再请求一次
    const res = await oneDwgByMap({
      mapId: route.params.mapId,
      projectId: route.params.id
    })
    objId = res.data.id
  } else {
    url = '/sp/modelMain/linkObjects.do'
    objId = fileId.value
  }
  modelId.value = id
  fetchService.bodyPost(url, { id: objId, objectId: [id] }).then((res: any) => {
    if (res.code === 200) {
      router.push(linkUrl.value)
      open.value = false
      emit('bind', true)
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务错误，请联系网站管理员'
      })
    }
  })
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
