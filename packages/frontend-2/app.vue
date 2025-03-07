<template>
  <div id="smartlink" class="bg-foundation-page text-foreground h-full">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <SingletonManagers />
  </div>
</template>
<script setup lang="ts">
import { useTheme } from '~~/lib/core/composables/theme'
import { useAuthManager } from '~~/lib/auth/composables/auth'
import { useMixpanelInitialization } from '~~/lib/core/composables/mp'
import dayjs from 'dayjs'
// 导入本地化插件
import 'dayjs/locale/zh-cn'
// 设置 dayjs 的语言环境为简体中文

import { useAppStore } from '~/lib/core/helpers/pinia'
import { useUserStore } from '~/store/user'
import { useActiveUser } from '~/lib/auth/composables/activeUser'

const { activeUser } = useActiveUser()
const appStore = useAppStore()
const userStore = useUserStore()
dayjs.locale('zh-cn')

const { isDarkTheme } = useTheme()
appStore.handleGetAllDict()
if (!userStore.userPermissions?.length) {
  userStore.handleGetUserPermissionByUserId(activeUser.value?.id)
}

useHead({
  // Title suffix
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} - SMARTLINK` : 'SMARTLINK',
  htmlAttrs: {
    class: computed(() => (isDarkTheme.value ? `dark` : ``)),
    lang: 'en'
  },
  bodyAttrs: {
    class: 'simple-scrollbar bg-foundation-page text-foreground'
  }
})

const { watchAuthQueryString } = useAuthManager()
watchAuthQueryString()

// Awaiting to block the app from continuing until mixpanel tracking is fully initialized
await useMixpanelInitialization()
</script>
<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.1s;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
