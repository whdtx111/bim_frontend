<template>
  <div>
    <Menu as="div" class="ml-2 flex items-center">
      <MenuButton v-slot="{ open: userOpen }">
        <span class="sr-only">打开用户菜单</span>
        <UserAvatar v-if="!userOpen" size="base" :user="activeUser" hover-effect />
        <UserAvatar v-else size="base" hover-effect>
          <XMarkIcon class="w-5 h-5" />
        </UserAvatar>
      </MenuButton>
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="transform opacity-0 scale-95"
        enter-to-class="transform opacity-100 scale-100"
        leave-active-class="transition ease-in duration-75"
        leave-from-class="transform opacity-100 scale-100"
        leave-to-class="transform opacity-0 scale-95"
      >
        <MenuItems
          class="absolute right-0 md:right-4 top-14 md:top-16 w-full md:w-64 origin-top-right bg-foundation outline outline-2 outline-primary-muted rounded-md shadow-lg overflow-hidden"
        >
          <!-- <MenuItem v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'bg-foundation-focus' : '',
                'flex items-center justify-between px-2 py-3 text-sm text-primary cursor-pointer transition border-b border-primary'
              ]"
              @click="goToConnectors()"
            >
              Connector Downloads
              <CloudArrowDownIcon class="w-5 h-5 mr-2 text-primary" />
            </NuxtLink>
          </MenuItem> -->
          <MenuItem v-slot="{ active }" disabled>
            <div class="flex items-center hover-bg gap-2 py-2 px-2">
              <ElAvatar :src="userStore.userInfo.avatar" :size="40"></ElAvatar>
              <span class="flex flex-col">
                <span class="font-bold">{{ userStore.userInfo.name }}</span>
                <span class="email text-xs color-gray">
                  {{ userStore.userInfo.email }}
                </span>
              </span>
            </div>
          </MenuItem>
          <MenuItem v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'hover-bg' : '',
                'flex items-center justify-between px-2 py-3 text-sm text-foreground cursor-pointer transition'
              ]"
              @click="handleToSubscriptionCenter"
            >
              <span class="subscription-center flex items-center gap-2">
                <span>
                  <i class="iconfont icon-dingyuezhongxin flex"></i>
                </span>
                <span>订阅中心</span>
              </span>
            </NuxtLink>
          </MenuItem>
          <MenuItem v-if="activeUser" v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'hover-bg' : '',
                'flex items-center justify-between px-2 py-3 text-sm text-foreground cursor-pointer transition'
              ]"
              @click="() => (showProfileEditDialog = true)"
            >
              <span class="flex items-center gap-2">
                <span>
                  <i class="iconfont icon-zhongmingming flex"></i>
                </span>
                <span>修改用户信息</span>
              </span>
            </NuxtLink>
          </MenuItem>
          <!--
          <MenuItem v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'bg-foundation-focus' : '',
                'flex items-center  justify-between px-2 py-3 text-sm text-foreground cursor-pointer transition'
              ]"
              @click="onThemeClick"
            >
              {{ isDarkTheme ? '明主题' : '暗主题' }}
              <Icon class="w-5 h-5 mr-2" />
            </NuxtLink>
          </MenuItem> -->
          <!-- <MenuItem v-if="activeUser" v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'bg-foundation-focus' : '',
                'flex items-center justify-between px-2 py-3 text-sm text-foreground cursor-pointer transition'
              ]"
              @click="toggleInviteDialog"
            >
              Invite to Speckle
              <EnvelopeIcon class="w-5 h-5 mr-2" />
            </NuxtLink>
          </MenuItem> -->
          <MenuItem v-if="activeUser" v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'hover-bg' : '',
                'flex items-center gap-2 px-2 py-3 text-sm cursor-pointer transition divider-top'
              ]"
              @click="logout"
            >
              <ArrowLeftOnRectangleIcon class="w-5 h-5 flex" />
              <span>退出登录</span>
            </NuxtLink>
          </MenuItem>
          <MenuItem v-if="!activeUser" v-slot="{ active }">
            <NuxtLink
              :class="[
                active ? 'hover-bg' : '',
                'flex items-center  justify-between px-2 py-3 text-sm cursor-pointer transition'
              ]"
              :to="loginUrl"
            >
              登入
              <ArrowRightOnRectangleIcon class="w-5 h-5 mr-2" />
            </NuxtLink>
          </MenuItem>
          <!--          <MenuItem v-if="version">
            <div class="px-2 pb-1 text-tiny text-foreground-2">
              Version {{ version }}
            </div>
          </MenuItem>-->
        </MenuItems>
      </Transition>
    </Menu>
    <ServerInviteDialog v-model:open="showInviteDialog" />
    <UserProfileEditDialog v-model:open="showProfileEditDialog" />
  </div>
</template>
<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  XMarkIcon,
  ArrowLeftOnRectangleIcon,
  ArrowRightOnRectangleIcon,
  SunIcon,
  MoonIcon
  // EnvelopeIcon,
  // CloudArrowDownIcon
} from '@heroicons/vue/24/solid'
import { useQuery } from '@vue/apollo-composable'
import { Optional } from '@speckle/shared'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { useAuthManager } from '~~/lib/auth/composables/auth'
import { loginRoute } from '~~/lib/common/helpers/route'
import { useTheme, AppTheme } from '~~/lib/core/composables/theme'
import { serverVersionInfoQuery } from '~~/lib/core/graphql/queries'
import { useUserStore } from '~/store/user'

const { logout } = useAuthManager()
const { activeUser } = useActiveUser()
const userStore = useUserStore()
const { isDarkTheme, setTheme } = useTheme()
const { result } = useQuery(serverVersionInfoQuery)
const route = useRoute()
const router = useRouter()

const showInviteDialog = ref(false)
const showProfileEditDialog = ref(false)
const token = computed(() => route.query.token as Optional<string>)

const Icon = computed(() => (isDarkTheme.value ? SunIcon : MoonIcon))
const version = computed(() => result.value?.serverInfo.version)

// const toggleInviteDialog = () => {
//   showInviteDialog.value = true
// }

const onThemeClick = () => {
  if (isDarkTheme.value) {
    setTheme(AppTheme.Light)
  } else {
    setTheme(AppTheme.Dark)
  }
}

// const goToConnectors = () => {
//   router.push('/downloads')
// }

const loginUrl = computed(() =>
  router.resolve({
    path: loginRoute,
    query: {
      token: token.value || undefined
    }
  })
)

const handleToSubscriptionCenter = () => {
  router.push('/subscriptionCenter')
}
</script>

<style scoped lang="scss">
.hover-bg {
  background-color: var(--el-fill-color-light) !important;
}
.color-gray {
  color: rgba(102, 112, 133, 1);
}
.subscription-center {
  color: rgba(255, 153, 0, 1);
}
.divider-top {
  border-top: 1px solid rgba(234, 236, 240, 1);
}
</style>
