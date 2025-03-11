<template>
  <nav class="fixed top-0 h-14 max-w-full w-full transition z-20 bg-blue-500">
    <div class="px-4">
      <div class="flex items-center h-14 transition-all justify-between">
        <div class="flex items-center">
          <HeaderLogoBlock :active="false" class="" />
          <div v-if="!isMobileDevice()" class="flex items-center h-full ml-10">
            <div
              v-for="(item, index) in topNavigationFilter"
              :key="index"
              :class="`flex flex-row items-center text-base pb-3 pt-2 mt-3 rounded-t-lg px-3 md:px-3 lg:px-6 truncate ${
                active === item.index
                  ? 'bg-white text-blue-600 nav-active'
                  : 'text-white'
              } ${item.disabled ? 'cursor-pointer' : 'cursor-no-drop'}`"
              @click="handleSelect(item)"
            >
              <svg class="icon" aria-hidden="true" style="font-size: 24px">
                <use
                  :xlink:href="active === item.index ? item.activeIcon : item.icon"
                ></use>
              </svg>
              <span class="indent-1">
                {{ item.title }}
              </span>
            </div>
          </div>
        </div>
        <div>
          <div class="flex items-center">
            <div v-if="isMobileDevice()" class="text-white mr-3">
              <ElIcon @click="toggle"><FullScreen /></ElIcon>
            </div>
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
import { useFullscreen } from '@vueuse/core'
import { emit } from '~/lib/common/helpers/emitter'
import { useUserStore } from '~/store/user'

const { isFullscreen, enter, exit, toggle } = useFullscreen()

const userStore = useUserStore()
const router = useRouter()
const { activeUser } = useActiveUser()
const tourState = useTourStageState()
// const active = ref(3)
const active = useNavActive()

const topNavigationFilter = computed(() => {
  return topNavigation.filter((item: any) =>
    userStore.hasPermission(item.permissionCodes)
  )
})

if (isMobileDevice()) {
  tourState.value.isMobileDevice = true
  tourState.value.isStructure = false
} else {
  tourState.value.isMobileDevice = false
  tourState.value.isStructure = true
}

const handleSelect = (item: any) => {
  if (item.disabled) {
    active.value = item.index
    router.push({ path: item.to })
  }
}

emit.on('file-upload-mobile', () => {
  if (isMobileDevice() && !isFullscreen.value) {
    enter()
  }
})
</script>
<style scoped>
.nav-active {
  border-radius: 10px 10px 0px 0px;
  border: 1px solid #fff;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.8) 0%, #fff 100%);
  color: rgb(59 130 246 / var(--tw-bg-opacity));
  font-weight: 600;
}
</style>
