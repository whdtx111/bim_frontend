<template>
  <div
    ref="parentEl"
    class="absolute w-full h-full pointer-events-none overflow-hidden"
  >
    <!-- Add new thread bubble -->
    <ViewerAnchoredPointNewThread
      v-if="canPostComment"
      v-model="buttonState"
      class="z-[13]"
      @close="closeNewThread"
    />
    <!-- Comment bubbles -->
    <ViewerAnchoredPointThread
      v-for="thread in Object.values(commentThreads)"
      v-show="!hideBubbles || isOpenThread(thread.id)"
      :key="thread.id"
      :model-value="thread"
      :class="openThread?.id === thread.id ? 'z-[12]' : 'z-[11]'"
      @update:model-value="onThreadUpdate"
      @update:expanded="onThreadExpandedChange"
      @next="(model) => openNextThread(model)"
      @prev="(model) => openPrevThread(model)"
      @close="hideBubbles = true"
    />

    <!-- Active users -->
    <ViewerAnchoredPointUser
      v-for="user in Object.values(users)"
      :key="user.state.sessionId"
      :user="user"
      class="z-[10]"
    />

    <!-- Active user avatars in navbar -->
    <Portal to="secondary-actions">
      <ViewerScope :state="state">
        <div v-if="usersWithAvatars.length > 0" class="px-1 py-1 flex items-center">
          <!-- <UserAvatarGroup :users="activeUserAvatars" :overlap="false" hover-effect /> -->
          <template v-for="user in usersWithAvatarsEasy" :key="user.id">
            <div class="userBotton">
              <button @click="setUserSpotlight(user.sessionId)">
                <UserAvatar
                  v-tippy="
                    `${
                      user.sessionId === spotlightUserSessionId ? '停止关注' : '跟随'
                    } ${user.user.name}`
                  "
                  :user="user.user"
                  hover-effect
                  :active="user.sessionId === spotlightUserSessionId"
                />
              </button>
            </div>
          </template>
          <div v-if="usersWithAvatars.length > 2" class="userBotton">
            <ElPopover placement="bottom" :width="100" trigger="click">
              <template #reference>
                <button @click="getUserList">
                  <div
                    class="text-gray-500 flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold uppercase transition w-8 h-8 text-sm bg-gray-200 border-2 border-foundation hover:border-gray-200 focus:border-gray-200 active:scale-95 pb-px"
                  >
                    +{{ usersWithAvatars.length - 2 }}
                  </div>
                </button>
              </template>
              <ElRow class="space-y-0.5">
                <ElCol
                  v-for="item in usersWithAvatars"
                  :key="item.id"
                  v-tippy="
                    `${
                      item.sessionId === spotlightUserSessionId ? '停止关注' : '跟随'
                    } ${item.user.name}`
                  "
                  :span="24"
                  class="truncate cursor-pointer hover:bg-primary-muted p-2"
                  @click="setUserSpotlight(item.sessionId)"
                >
                  {{ item.user.name }}
                </ElCol>
              </ElRow>
            </ElPopover>
          </div>
        </div>
      </ViewerScope>
    </Portal>

    <!-- Active user tracking cancel & Follower count display -->
    <div
      v-if="(spotlightUserSessionId && spotlightUser) || followers.length !== 0"
      class="absolute w-screen mt-[3.5rem] h-[calc(100vh-3.5rem)] z-10 p-1"
    >
      <div
        class="w-full h-full outline -outline-offset-0 outline-8 rounded-md outline-blue-500/40"
      >
        <div class="absolute bottom-4 right-4 p-2 pointer-events-auto">
          <FormButton
            v-if="spotlightUserSessionId && spotlightUser"
            size="xs"
            class="truncate"
            @click="() => (spotlightUserSessionId = null)"
          >
            <span>停止后 {{ spotlightUser?.userName.split(' ')[0] }}</span>
          </FormButton>
          <div
            v-else
            v-tippy="followers.map((u) => u.name).join(', ')"
            class="text-xs p-2 font-bold text-primary"
          >
            接着是 {{ followers[0].name.split(' ')[0] }}
            <span v-if="followers.length > 1">
              & {{ followers.length - 1 }}
              {{ followers.length - 1 === 1 ? 'other' : 'others' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Nullable } from '@speckle/shared'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { LimitedUser } from '~~/lib/common/generated/gql/graphql'
import { SetFullyRequired } from '~~/lib/common/helpers/type'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useViewerUserActivityTracking } from '~~/lib/viewer/composables/activity'
import {
  CommentBubbleModel,
  useViewerCommentBubblesProjection,
  useViewerNewThreadBubble
} from '~~/lib/viewer/composables/commentBubbles'
import { useCheckViewerCommentingAccess } from '~~/lib/viewer/composables/commentManagement'
import {
  useInjectedViewerInterfaceState,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { useThreadUtilities } from '~~/lib/viewer/composables/ui'

const parentEl = ref(null as Nullable<HTMLElement>)
const { isLoggedIn } = useActiveUser()
const { sessionId } = useInjectedViewerState()
const { users } = useViewerUserActivityTracking({ parentEl })
const { isOpenThread, open } = useThreadUtilities()

const canPostComment = useCheckViewerCommentingAccess()

const followers = computed(() => {
  if (!isLoggedIn.value) return []
  const res = [] as LimitedUser[]
  Object.values(users.value).forEach((model) => {
    if (model.state.ui.spotlightUserSessionId === sessionId.value)
      res.push(model.user as LimitedUser)
  })
  return res
})

const {
  spotlightUserSessionId,
  threads: {
    openThread: { thread: openThread },
    items: commentThreads,
    hideBubbles
  }
} = useInjectedViewerInterfaceState()

useViewerCommentBubblesProjection({ parentEl })

const { buttonState, closeNewThread } = useViewerNewThreadBubble({
  parentEl
})

const state = useInjectedViewerState()

const onThreadUpdate = (thread: CommentBubbleModel) => {
  // Being careful not to mutate old value directly to ensure watchers work properly
  commentThreads.value = {
    ...commentThreads.value,
    [thread.id]: thread
  }
}

const onThreadExpandedChange = (isExpanded: boolean) => {
  if (isExpanded) {
    closeNewThread()
  }
}

const allThreadsChronologicalOrder = computed(() => {
  const vals = Object.values(commentThreads.value)

  return vals.sort(
    (a, b) => new Date(b.createdAt).getUTCDate() - new Date(a.createdAt).getUTCDate()
  )
})

const openNextThread = (currentThread: CommentBubbleModel) => {
  const threadCount = allThreadsChronologicalOrder.value.length
  let currentThreadIndex = allThreadsChronologicalOrder.value.findIndex(
    (t) => currentThread.id === t.id
  )
  if (++currentThreadIndex > threadCount - 1) currentThreadIndex = 0
  const nextThread = allThreadsChronologicalOrder.value[currentThreadIndex]
  if (!nextThread) return

  open(nextThread.id)
}

const openPrevThread = (currentThread: CommentBubbleModel) => {
  const threadCount = allThreadsChronologicalOrder.value.length
  let currentThreadIndex = allThreadsChronologicalOrder.value.findIndex(
    (t) => currentThread.id === t.id
  )
  if (--currentThreadIndex < 0) currentThreadIndex = threadCount - 1
  const nextThread = allThreadsChronologicalOrder.value[currentThreadIndex]
  if (!nextThread) return

  open(nextThread.id)
}

const usersWithAvatars = computed(() =>
  Object.values(users.value).filter(
    (u): u is SetFullyRequired<typeof u, 'user'> => !!u.user
  )
)

const usersWithAvatarsEasy = computed(() => {
  if (usersWithAvatars.value.length > 2) {
    return usersWithAvatars.value.slice(0, 2)
  }
  return usersWithAvatars.value
})

const spotlightUser = computed(() => {
  return Object.values(users.value).find(
    (u) => u.sessionId === spotlightUserSessionId.value
  )
})

const mp = useMixpanel()
function setUserSpotlight(sessionId: string) {
  if (spotlightUserSessionId.value === sessionId) {
    spotlightUserSessionId.value = null
    mp.track('Viewer Action', {
      type: 'action',
      name: 'spotlight-mode',
      action: 'stop',
      source: 'navbar'
    })
    return
  }

  spotlightUserSessionId.value = sessionId
  mp.track('Viewer Action', {
    type: 'action',
    name: 'spotlight-mode',
    action: 'start',
    source: 'navbar'
  })
}
</script>

<style>
.userBotton {
  &:not(:first-child) {
    margin-left: -10px;
  }
}
</style>
