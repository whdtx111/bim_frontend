<template>
  <div class="bg-foundation rounded-lg pl-8 pr-4 py-4 shadow">
    <div
      class="relative flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between flex-wrap"
    >
      <div class="flex group">
        <label class="max-w-full overflow-hidden">
          <div
            class="grow-textarea max-w-96 overflow-hidden"
            :data-replicated-value="titleState"
            :class="titleInputClasses"
          >
            <textarea
              ref="titleInput"
              v-model="titleState"
              maxlength="512"
              :class="titleInputClasses"
              placeholder="请输入有效的标题"
              rows="1"
              spellcheck="false"
              :cols="titleState.length < 20 ? titleState.length : undefined"
              :disabled="anyMutationsLoading || !canEdit"
              @keydown="onUpdatableInputKeydown"
              @blur="save()"
              @input="onInputChange()"
            />
          </div>
        </label>
        <PencilIcon
          v-if="canEdit"
          class="shrink-0 ml-2 mt-3 w-4 h-4 cursor-pointer opacity-0 group-hover:opacity-100 transition text-foreground-2"
          @click="handleAddPropertyInfo"
        />
      </div>
      <div class="flex items-center flex-wrap">
        <div class="flex items-center mr-2 sm:mr-0">
          <!-- <div class="flex items-center space-x-1 sm:space-x-1.5 mr-7">
            <img
              src="~~/assets/images/model/edition.svg"
              class="h-4"
              alt="Projection"
            />
            <span class="text-slate-400">版本</span>
            <span class="font-semibold text-slate-400">
              {{ project.versionCount.totalCount || 0 }}
            </span>
          </div>
          <div class="flex items-center space-x-1 sm:space-x-1.5 mr-7">
            <img
              src="~~/assets/images/model/modelCount.svg"
              class="h-4"
              alt="Projection"
            />
            <span class="text-slate-400">模型</span>
            <span class="font-semibold text-slate-400">
              {{ project.modelCount.totalCount || 0 }}
            </span>
          </div> -->
          <div class="flex items-center space-x-1 sm:space-x-1.5 mr-7">
            <!-- <img
              src="~~/assets/images/model/commentThreadCount.svg"
              class="h-4"
              alt="模型"
            /> -->
            <i
              class="iconfont icon-moxingchakan text-slate-400"
              style="font-size: 24px"
            ></i>
            <span class="text-slate-400">模型</span>
            <span class="font-semibold text-slate-400">
              {{ modelCount || 0 }}
            </span>
          </div>
          <div class="flex items-center space-x-1 sm:space-x-1.5 mr-7">
            <!-- <img
              src="~~/assets/images/model/commentThreadCount.svg"
              class="h-4"
              alt="图纸"
            /> -->
            <i
              class="iconfont icon-tuzhiziliao text-slate-400"
              style="font-size: 20px"
            ></i>
            <span class="text-slate-400">图纸</span>
            <span class="font-semibold text-slate-400">
              {{ drawCount || 0 }}
            </span>
          </div>
          <div class="flex items-center space-x-1 sm:space-x-1.5 mr-7">
            <!-- <img
              src="~~/assets/images/model/commentThreadCount.svg"
              class="h-4"
              alt="文档"
            /> -->
            <i
              class="iconfont icon-documentation-files text-slate-400"
              style="font-size: 20px"
            ></i>
            <span class="text-slate-400">文档</span>
            <span class="font-semibold text-slate-400">
              {{ documentCount || 0 }}
            </span>
          </div>
          <div class="flex items-center space-x-1 sm:space-x-1.5">
            <!-- <img
              src="~~/assets/images/model/commentThreadCount.svg"
              class="h-4"
              alt="讨论"
            /> -->
            <i class="iconfont icon-taolun text-slate-400" style="font-size: 20px"></i>
            <span class="text-slate-400">讨论</span>
            <span class="font-semibold text-slate-400">
              {{ project.commentThreadCount.totalCount || 0 }}
            </span>
          </div>
        </div>
        <div class="flex sm:ml-10 mr-5">
          <FormButton
            class="mr-8 rounded-br-[0.8rem]"
            :icon-left="UsersIcon"
            style="font-size: 14px"
            @click="dialogOpen = true"
            v-if="ifShow"
          >
            {{ project.role === 'stream:owner' ? '管理团队' : '查看团队' }}
          </FormButton>
          <UserAvatarGroup :users="teamUsers" class="max-w-[104px]" />
        </div>
      </div>
    </div>
    <ProjectPropertyInfo
      ref="propertyInfoRef"
      v-model:form="descriptionState"
      @save="save"
    />
    <!--    <ProjectPageTeamDialog v-model:open="dialogOpen" :project="project" />-->
    <ProjectPageTeamDialogNew v-model:open="dialogOpen" :project="project" />
  </div>
</template>
<script setup lang="ts">
import {
  projectPageQuery,
  latestModelsPaginationQuery,
  latestModelsQuery
} from '~~/lib/projects/graphql/queries'
import { useQuery, useQueryLoading } from '@vue/apollo-composable'
import { graphql } from '~~/lib/common/generated/gql'
import { PencilIcon } from '@heroicons/vue/20/solid'
import { UsersIcon } from '@heroicons/vue/24/outline'
import { ProjectUpdateInput } from '~~/lib/common/generated/gql/graphql'
import { omit, debounce, trim, cloneDeep } from 'lodash-es'
import { isNullOrUndefined, Nullable } from '@speckle/shared'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useMutationLoading } from '@vue/apollo-composable'
import { useUpdateProject } from '~~/lib/projects/composables/projectManagement'
import { canEditProject } from '~~/lib/projects/helpers/permissions'
import { FetchService } from '~~/lib/server/fetch/service'
import { dwgList } from '~~/lib/auth/services/model'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useUserStore } from '~/store/user'

graphql(`
  fragment ProjectPageProjectHeader on Project {
    id
    role
    name
    description
    visibility
    allowPublicComments
  }
`)

const props = defineProps<{
  project: any
}>()

const userStore = useUserStore()
const appStore = useAppStore()
const propertyInfo = {
  projectName: '',
  projectCode: '',
  projectType: '',
  projectNature: '',
  projectAddress: '',
  projectUnit: '',
  projectDesignUnit: '',
  projectConstructUnit: '',
  projectScale: '',
  projectScope: '',
  projectFunctionPosition: '',
  projectContent: '',
  projectDivider: '',
  projectRoadLevel: '',
  projectMoneyResource: '',
  projectDesignPlan: '',
  startPlaceName: '',
  endPlaceName: '',
  startPile: '',
  endPile: '',
  customFields: {}
}
const mp = useMixpanel()
const anyMutationsLoading = useMutationLoading()
const updateProject = useUpdateProject()
const route = useRoute()
const fetchService = new FetchService()

const titleInput = ref(null as Nullable<HTMLTextAreaElement>)
const descriptionInput = ref(null as Nullable<HTMLTextAreaElement>)
const descriptionState = ref(propertyInfo)
const titleState = ref('')
const dialogOpen = ref(false)

const modelCount = ref(0)
const drawCount = ref(0)
const documentCount = ref(0)

const propertyInfoRef = ref()

const { result: baseResult, variables: latestModelsVariables } = useQuery(
  latestModelsQuery,
  () => {
    return { projectId: route.params.id + '' }
  }
)

const canEdit = computed(() => canEditProject(props.project))
const projectId = computed(() => route.params.id)

const ifShow = computed(() => {
  return (
    props.project.role === 'stream:owner' ||
    userStore.hasPermission(['permissionMgt:1,2'])
  )
})

const inputResetClasses = computed(() => [
  'p-0 bg-transparent border-transparent focus:outline-none focus:ring-0'
])
const descriptionInputClasses = computed(() => [
  'normal placeholder:text-foreground-2 text-foreground-2 focus:text-foreground',
  'border-0 border-b-2 focus:border-outline-3',
  ...inputResetClasses.value
])
const titleInputClasses = computed(() => [
  'h4 tracking-tight border-0 border-b-2 transition focus:border-outline-3 max-w-full font-semibold',
  ...inputResetClasses.value
])

const currentUpdate = computed((): ProjectUpdateInput => {
  const project = props.project
  const newDescription = JSON.stringify(cloneDeep(descriptionState.value))
  const newTitle = trim(titleState.value)

  return {
    id: project.id,
    description: project.description !== newDescription ? newDescription : null,
    name: project.name !== newTitle ? newTitle : null
  }
})

const anythingToUpdate = computed(() => {
  const updates = omit(currentUpdate.value, ['id'])
  return Object.values(updates).some((u) => !isNullOrUndefined(u))
})

const resetTitle = () => (titleState.value = props.project.name || '')
const resetDescription = () => {
  descriptionState.value =
    props.project.description && isJSON(props.project.description)
      ? JSON.parse(props.project.description)
      : cloneDeep(propertyInfo)
  !descriptionState.value.customFields && (descriptionState.value.customFields = {})
}

const isJSON = (str: any) => {
  if (typeof str !== 'string') {
    return false
  }
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

const resetInputs = () => {
  resetTitle()
  resetDescription()
}

watch(
  () => props.project.description,
  () => {
    resetDescription()
  },
  { immediate: true }
)

watch(
  () => props.project.name,
  () => {
    resetTitle()
  },
  { immediate: true }
)

const save = async () => {
  if (!anythingToUpdate.value || anyMutationsLoading.value) return
  const update = currentUpdate.value

  mp.track('Stream Action', {
    type: 'action',
    name: 'update',
    action: 'name or description',
    source: 'header'
  })
  const res = await updateProject(update, {
    optimisticResponse: {
      projectMutations: {
        __typename: 'ProjectMutations',
        update: {
          __typename: 'Project',
          ...props.project,
          name: update.name || props.project.name,
          description:
            update.description !== null ? update.description : props.project.description
        }
      }
    }
  })

  if (res?.id) {
    resetInputs()
    propertyInfoRef.value.handleClose()
  }
}

const onUpdatableInputKeydown = (e: KeyboardEvent) => {
  if (e.code === 'Enter') {
    titleInput.value?.blur()
    descriptionInput.value?.blur()
  }
}

const teamUsers = computed(() => props.project.team.map((t: any) => t.user))

// Auto-save if editing & no key press for a few seconds
const onInputChange = debounce(() => {
  save()
}, 2000)

const handleAddPropertyInfo = () => {
  propertyInfoRef.value.handleOpen()
}

onMounted(async () => {
  const dwgs = await dwgList({ projectId: projectId.value })
  const dwgsCount = dwgs.code === 200 ? dwgs.data.length : 0
  console.log(2222222)
  fetchService
    .get('/sp/modelMain/getAllStreamFiles.do', { streamId: projectId.value })
    .then((res: any) => {
      if (res.code === 200) {
        modelCount.value = baseResult.value?.project.models.totalCount || 0
        drawCount.value =
          res.data.filter((item: any) => item.type === 'drawing')?.length + dwgsCount ||
          dwgsCount
        documentCount.value =
          res.data.filter((item: any) => item.type === 'file')?.length || 0
        console.log('baseResult:', baseResult)
      }
    })
})
</script>
<style scoped>
/** more info: https://css-tricks.com/the-cleanest-trick-for-autogrowing-textareas/ */
.grow-textarea {
  /* easy way to plop the elements on top of each other and have them both sized based on the tallest one's height */
  display: grid;
}

.grow-textarea::after {
  /* Note the weird space! Needed to preventy jumpy behavior */
  content: attr(data-replicated-value) ' ';

  /* This is how textarea text behaves */
  white-space: pre-wrap;

  /* Hidden from view, clicks, and screen readers */
  visibility: hidden;
}

.grow-textarea > textarea {
  /* You could leave this, but after a user resizes, then it ruins the auto sizing */
  resize: none;

  /* Firefox shows scrollbar on growth, you can hide like this. */
  overflow: hidden;
}

.grow-textarea > textarea,
.grow-textarea::after {
  /* Place on top of each other - has to have the same styling as the textarea! */
  grid-area: 1 / 1 / 2 / 2;
}
</style>
