<template>
  <nav
    class="fixed top-0 h-14 max-w-full w-full shadow hover:shadow-md transition z-20 bg-blue-500"
  >
    <div class="px-4">
      <div class="flex items-center h-14 transition-all justify-between">
        <div class="flex items-center">
          <HeaderLogoBlock :active="false" class="lg:mr-20 md:mr-10" />

          <div class="flex items-center h-full ml-10" v-if="!isMobileDevice()">
            <div
              v-for="(item, index) in topNavigation"
              :key="index"
              :class="`text-base font-semibold lg:px-6 pb-3 pt-2 mt-3 rounded-t-lg md:px-3 ${
                active === item.index
                  ? 'bg-white text-blue-600 shadow-lg '
                  : 'text-white'
              } ${item.disabled ? 'cursor-pointer' : 'cursor-no-drop'}`"
              @click="handleSelect(item)"
            >
              {{ item.title }}
            </div>
          </div>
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

const router = useRouter()
const { activeUser } = useActiveUser()
const tourState = useTourStageState()
const active = ref(2)
console.log(isMobileDevice())

if (isMobileDevice()) {
  tourState.value.isMobileDevice = true
  tourState.value.isShowTable = false
  tourState.value.isStructure = false
} else {
  tourState.value.isMobileDevice = false
  tourState.value.isShowTable = true
  tourState.value.isStructure = true
}

const handleSelect = (item: any) => {
  if (item.disabled) {
    active.value = item.index
    router.push({ path: item.to })
  }
}
</script>
