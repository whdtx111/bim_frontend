<template>
  <div class="page-cardview-card ml-3 ml-2">
    <div class="flex flex-wrap justify-between px-8 mt-5">
      <h3 class="mb-2 font-semibold">{{ model.displayName }}</h3>
      <div @click="($event) => $emit('close')">
        <ElIcon class="cursor-pointer">
          <Close />
        </ElIcon>
      </div>
    </div>
    <div class="page-cardview-card-content px-8 pt-3 flex flex-row">
      <div class="page-cardview-card-info flex-1">
        <div>创建时间：{{ createdAt }}</div>
        <div>更新时间：{{ updatedAt }}</div>
        <div>创建人：黎晖</div>
        <div>版本数量：{{ model.versionCount.totalCount }}个</div>
      </div>
      <div class="flex-1" style="height: 120px">
        <PreviewImage :preview-url="model.previewUrl" />
      </div>
    </div>
    <div class="px-8 pb-5">
      <ElButton
        type="primary"
        size="default"
        style="font-size: 14px"
        @click="handleModel"
      >
        <i class="iconfont icon-moxingchakan pr-1"></i>
        模型查看
      </ElButton>
      <ElButton
        v-if="userStore.hasPermission(['dataTemplate:1,2'])"
        type="primary"
        size="default"
        style="font-size: 14px"
        @click="handleEdit"
      >
        <i class="iconfont icon-shujumoban pr-1"></i>
        数据模板
      </ElButton>
      <ElButton
        v-if="userStore.hasPermission(['dataTemplate:1,2'])"
        type="primary"
        size="default"
        style="font-size: 14px"
        @click="handleToTemplateMix"
      >
        <i class="iconfont icon-shujumoban pr-1"></i>
        数据模板(装配式)
      </ElButton>
    </div>
    <ClientOnly>
      <ElTabs v-model="activeName" class="page-cardview-card-tabs">
        <ElTabPane label="全部文件" name="first">
          <ProjectPageModelsTabPane :model="model" :project="project" />
        </ElTabPane>

        <ElTabPane label="图纸管理" name="second">
          <ProjectPageModelsTabPane
            :model="model"
            :project="project"
            :type="'drawing'"
          />
        </ElTabPane>

        <ElTabPane label="文档管理" name="third">
          <ProjectPageModelsTabPane :model="model" :project="project" :type="'file'" />
        </ElTabPane>
      </ElTabs>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '~/store/user'

const {
  public: { IS_DEV }
} = useRuntimeConfig()
import dayjs from 'dayjs'
import {
  ProjectPageLatestItemsModelsFragment,
  ProjectPageModelsCardProjectFragment
} from '~~/lib/common/generated/gql/graphql'
import { modelRoute, modelVersionsRoute } from '~~/lib/common/helpers/route'
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
const fetchService = new FetchService()

const props = defineProps<{
  model: ProjectPageLatestItemsModelsFragment
  project: ProjectPageModelsCardProjectFragment
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()

const { activeUser } = useActiveUser()

const activeName = ref<string>('first')

const model = computed(() => props.model)
const project = computed(() => props.project)
const createdAt = computed(() =>
  dayjs(model.value.createdAt).format('YYYY-MM-DD HH:mm')
)
const updatedAt = computed(() =>
  dayjs(model.value.updatedAt).format('YYYY-MM-DD HH:mm')
)

const templateRoute = (projectId: string, resourceIdString: string) =>
  `/dataTemplate/${projectId}/models/${encodeURIComponent(resourceIdString)}`

const templateMixRoute = (projectId: string, resourceIdString: string) =>
  `/dataTemplateMix/${projectId}/models/${encodeURIComponent(resourceIdString)}`

const handleModel = async () => {
  let isVip = false
  const projectId = project.value.id
  const modelId = model.value.id
  const { data: commitId } = await appStore.getResourceId(modelId)
  if (IS_DEV) {
    const path = modelRoute(projectId, modelId, '', false)
    router.push(path)
  } else {
    try {
      const params = {
        streamId: projectId,
        commitId
      }
      const { code, data } = (await fetchService.get(
        '/bff/psql/xiasan/vipUser',
        params
      )) as any
      if (code === 200) {
        isVip = data?.includes(activeUser.value.id)
      }
    } finally {
      const path = modelRoute(projectId, modelId, '', isVip)
      router.push(path)
    }
  }
}

const handleEdit = () => {
  const path = templateRoute(project.value.id, model.value.id)
  router.push(path)
}

const handleToTemplateMix = () => {
  const path = templateMixRoute(project.value.id, model.value.id)
  router.push(path)
}
</script>

<style scoped>
.page-cardview-card {
  width: 550px;
  height: 640px;
  background-color: #fff;
  border-radius: 5px;
  box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.12);
  font-family: 'PingFang Regular';

  &-info {
    h3 {
      font-size: 18px;
      font-family: 'PingFang Semibold';
    }

    div {
      width: 250px;
      text-overflow: ellipsis;
      overflow: hidden;
      word-break: break-all;
      white-space: nowrap;
      color: #94959c;
    }
  }

  :deep(&-tabs) {
    height: calc(680px - 281px);

    .el-tabs__nav-scroll {
      padding: 0 30px;
    }

    .el-tabs__header {
      margin: 0;
    }

    .el-tabs__content {
      flex: 1;
    }
  }
}
</style>
