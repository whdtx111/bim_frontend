<template>
  <nav
    class="fixed top-0 h-14 bg-foundation max-w-full w-full shadow hover:shadow-md transition z-20"
  >
    <div class="px-4">
      <div class="flex items-center h-14 transition-all justify-between">
        <div class="flex items-center">
          <HeaderLogoBlock :active="false" class="mr-20" />

          <!-- 面包屑 -->
          <!-- <div class="flex flex-shrink-0 items-center -ml-2 md:ml-0">
            <HeaderNavLink
              to="/"
              name="Dashboard"
              :separator="true"
              class="hidden md:inline-block"
            />
            <PortalTarget name="navigation"></PortalTarget>
          </div> -->

          <!-- 新增顶部导航模块 -->
          <ElMenu
            v-if="!isMobileDevice()"
            class="el-menu-demo"
            mode="horizontal"
            :ellipsis="false"
            :default-active="2"
            @select="handleSelect"
            style="background-color: transparent"
          >
            <ElMenuItem
              v-for="(item, index) in topNavigation"
              :key="index"
              :index="item.index"
              :disabled="!item.disabled"
            >
              <NuxtLink :to="item.to">{{ item.title }}</NuxtLink>
            </ElMenuItem>
          </ElMenu>
        </div>
        <div>
          <div class="flex items-center">
            <div class="hidden sm:flex">
              <PortalTarget name="secondary-actions"></PortalTarget>
              <PortalTarget name="primary-actions"></PortalTarget>
            </div>
            <!-- Notifications dropdown -->
            <HeaderNavNotifications />
            <!-- Profile dropdown -->
            <HeaderNavUserMenu />
          </div>
        </div>
      </div>
    </div>
    <PopupsSignIn v-if="!activeUser" />
  </nav>
</template>
<script setup lang="ts">
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { topNavigation } from '~~/lib/common/helpers/menu'
import { isMobileDevice } from '~~/lib/common/helpers/utils'

const { activeUser } = useActiveUser()
const tourState = useTourStageState()

if (isMobileDevice()) {
  tourState.value.isMobileDevice = true
  tourState.value.isShowTable = false
  tourState.value.isStructure = false
} else {
  tourState.value.isMobileDevice = false
  tourState.value.isShowTable = true
  tourState.value.isStructure = true
}
// const activeIndex = ref('/downloads')
const handleSelect = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
  // activeIndex.value = key
}
</script>
