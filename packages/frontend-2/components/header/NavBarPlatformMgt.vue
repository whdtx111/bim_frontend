<template>
  <nav class="fixed top-0 h-14 max-w-full w-full transition z-20 bg-blue-500">
    <div class="px-4">
      <div class="flex items-center h-14 transition-all justify-between">
        <div class="flex items-center">
          <HeaderLogoBlock :active="false" :is-go-home="false" />
          <ElTag type="primary" class="mx-2" size="default">管理平台</ElTag>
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
import { useUserStore } from '~/store/user'

const userStore = useUserStore()
const router = useRouter()
const { activeUser } = useActiveUser()
const tourState = useTourStageState()
// const active = ref(3)
const active = useNavActive()
</script>
<style scoped></style>
