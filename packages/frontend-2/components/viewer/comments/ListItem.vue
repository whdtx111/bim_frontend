<template>
  <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
  <div
    :class="`py-2 my-2 px-2 flex flex-row space-y-1 bg-foundation border-l-4 hover:shadow-lg hover:bg-primary-muted rounded transition cursor-pointer
      ${isOpenInViewer ? 'border-primary' : 'border-transparent'}
    `"
    @click="open(thread.id)"
  >
    <div style="width: 40%">
      <div style="width: 106px; height: 80px; position: relative; overflow: hidden">
        <img
          v-if="screenShot.url"
          class="w-full"
          style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
          "
          :src="screenShot.url"
          alt=""
        />
      </div>
      <div class="flex items-center space-x-1">
        <span class="grow truncate text-sm font-medium text-foreground-2">
          {{ thread.author.name }}
          <span v-if="threadAuthors.length !== 1">
            & {{ thread.replyAuthors.totalCount }} others
          </span>
        </span>
      </div>
    </div>
    <div
      style="width: 60%; padding-left: 16px"
      class="flex flex-col justify-center items-start w-full"
    >
      <div class="flex justify-between items-center w-full">
        <!-- <UserAvatarGroup :users="threadAuthors" /> -->
        <div class="flex flex-row justify-between items-center">
          <div
            class=""
            style="
              background-color: #f2f4f7;
              font-size: 12px;
              padding: 2px 6px;
              border-radius: 4px;
            "
          >
            #{{ serialNumber }}
          </div>
          <div
            class=""
            style="
              font-size: 12px;
              padding: 2px 6px;
              border-radius: 4px;
              margin-left: 4px;
            "
            :style="{
              backgroundColor: thread.archived
                ? ' rgba(0, 180, 42, 0.1)'
                : 'rgba(255, 125, 0, 0.1)',
              color: thread.archived ? ' rgba(0, 180, 42, 1)' : 'rgba(255, 125, 0, 1)'
            }"
          >
            {{ thread.archived ? '已处理' : '待处理' }}
          </div>
        </div>
        <FormButton
          v-tippy="thread.archived ? '撤回' : '已处理'"
          size="sm"
          :icon-left="thread.archived ? CheckCircleIcon : CheckCircleIconOutlined"
          text
          hide-text
          :disabled="!canArchiveOrUnarchive"
          :color="thread.archived ? 'default' : 'default'"
          @click.stop="toggleCommentResolvedStatus()"
          style="margin-right: -10px"
        ></FormButton>
      </div>

      <div class="truncate text-sm mb-1" style="height: 42px; margin: 6px 0">
        {{ thread.rawText }}
      </div>
      <div
        :class="`w-full  text-xs font-bold flex flex-row items-center justify-end space-x-2 w-full  ${
          thread.replies.totalCount > 0 ? 'text-primary' : 'text-foreground-2'
        } mb-1`"
      >
        <span v-if="!isThreadResourceLoaded" v-tippy="'谈话开始于一个不同的版本。'">
          <ExclamationCircleIcon class="w-4 h-4" />
        </span>
        <span>
          {{ thread.replies.totalCount }}
          {{ thread.replies.totalCount === 1 ? '回复' : '回答' }}
        </span>
        <span class="text-foreground-2 text-xs">
          {{ formattedDate }}
        </span>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { CheckCircleIcon } from '@heroicons/vue/24/solid'
import { CheckCircleIcon as CheckCircleIconOutlined } from '@heroicons/vue/24/outline'
import { ExclamationCircleIcon } from '@heroicons/vue/20/solid'
import {
  LoadedCommentThread,
  useInjectedViewerInterfaceState,
  useInjectedViewerLoadedResources,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import dayjs from 'dayjs'
import { ResourceType } from '~~/lib/common/generated/gql/graphql'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { useArchiveComment } from '~~/lib/viewer/composables/commentManagement'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { Roles } from '@speckle/shared'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useThreadUtilities } from '~~/lib/viewer/composables/ui'

const props = defineProps<{
  thread: LoadedCommentThread
  screenShot: any
  serialNumber: number
}>()

console.log(props.thread)

const { resourceItems } = useInjectedViewerLoadedResources()
const {
  threads: { openThread }
} = useInjectedViewerInterfaceState()
const { open: openThreadRaw } = useThreadUtilities()

const mp = useMixpanel()
const open = (id: string) => {
  openThreadRaw(id)
  mp.track('Comment Action', {
    type: 'action',
    name: 'toggle',
    status: !isOpenInViewer.value,
    source: 'sidebar'
  })
}

const formattedDate = computed(() => dayjs(props.thread.createdAt).from(dayjs()))

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const isThreadResourceLoaded = computed(() => {
  const thread = props.thread
  const loadedResources = resourceItems.value
  const resourceLinks = thread.resources

  const objectLinks = resourceLinks
    .filter((l) => l.resourceType === ResourceType.Object)
    .map((l) => l.resourceId)
  const commitLinks = resourceLinks
    .filter((l) => l.resourceType === ResourceType.Commit)
    .map((l) => l.resourceId)

  if (loadedResources.some((lr) => objectLinks.includes(lr.objectId))) return true
  if (loadedResources.some((lr) => lr.versionId && commitLinks.includes(lr.versionId)))
    return true

  return false
})

const isOpenInViewer = computed(() => openThread.thread.value?.id === props.thread.id)

const threadAuthors = computed(() => {
  const authors = [props.thread.author]
  for (const author of props.thread.replyAuthors.items) {
    if (!authors.find((u) => u.id === author.id)) authors.push(author)
  }
  return authors
})

const { activeUser } = useActiveUser()
const archiveComment = useArchiveComment()
const { triggerNotification } = useGlobalToast()
const {
  resources: {
    response: { project }
  }
} = useInjectedViewerState()

const canArchiveOrUnarchive = computed(
  () =>
    activeUser.value &&
    (props.thread.author.id === activeUser.value.id ||
      project.value?.role === Roles.Stream.Owner)
)

const toggleCommentResolvedStatus = async () => {
  await archiveComment(props.thread.id, !props.thread.archived)
  mp.track('Comment Action', {
    type: 'action',
    name: 'archive',
    status: !props.thread.archived
  })
  triggerNotification({
    description: `评论问题${props.thread.archived ? '已撤回' : '已处理'}`,
    type: ToastNotificationType.Info
  })
}
</script>
