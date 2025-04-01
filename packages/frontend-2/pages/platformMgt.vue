<template>
  <div class="content">
    <div class="menu-content">
      <ClientOnly>
        <ElMenu :default-active="activeIndex">
          <ElMenuItem
            v-for="menu in menus"
            :index="menu.id"
            :disabled="!menu.enable"
            @click="changePath"
          >
            <template #default>
              <div class="menu-item">
                <div class="icon-content">
                  <span :class="['icon', 'iconfont', menu.icon]"></span>
                </div>
                <label>{{ menu.name }}</label>
              </div>
            </template>
          </ElMenuItem>
        </ElMenu>
      </ClientOnly>
    </div>
    <div v-if="showContent" class="page-content">
      <ClientOnly>
        <NuxtPage />
      </ClientOnly>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ElMenu, ElMenuItem } from 'element-plus'
import { useUserStore } from '~/store/user'

definePageMeta({
  layout: 'platform',
  middleware(to, from) {
    if (process.server) {
      return
    }
    const userStore = useUserStore()
    if (!userStore.hasAllowVisitPlatform) {
      return navigateTo('/401')
    }
    return undefined
  }
})
const route = useRoute()
const activeIndex = ref<string>('')
const router = useRouter()
const showContent = ref<boolean>(true)
const menus = ref([
  {
    name: '用户管理',
    path: '/platformMgt/userMgt',
    id: 'platformMgt-userMgt',
    icon: 'icon-quanxian',
    enable: true
  },
  {
    name: '预置资源',
    path: '/platformMgt/resourcePreset',
    id: 'platformMgt-resourcePreset',
    icon: 'icon-yuzhiziyuan',
    enable: true
  },
  {
    name: '订阅配置',
    path: '/platformMgt/subscriptionConfiguration',
    id: 'platformMgt-subscriptionConfiguration',
    icon: 'icon-dingyuepeizhi',
    enable: true
  },
  {
    name: '订阅管理',
    path: '/platformMgt/subscriptionMgt',
    id: 'platformMgt-subscriptionMgt',
    icon: 'icon-dingyueguanli',
    enable: true
  },
  {
    name: '财务管理',
    path: '/platformMgt/financialMgt',
    id: 'platformMgt-financialMgt',
    icon: 'icon-caiwuguanli',
    enable: true
  }
])

onMounted(() => {
  let matchMenu
  if (route.path === '/platformMgt') {
    matchMenu = menus.value[0]
  } else {
    matchMenu = menus.value.find((menu) => route.path === menu.path)
  }

  matchMenu && router.push(matchMenu.path)
})

watch(
  () => route.path,
  (newPath) => {
    if (newPath.includes('userMgt')) {
      activeIndex.value = 'platformMgt-userMgt'
    } else if (newPath.includes('resourcePreset')) {
      activeIndex.value = 'platformMgt-resourcePreset'
    } else if (newPath.includes('subscriptionConfiguration')) {
      activeIndex.value = 'platformMgt-subscriptionConfiguration'
    } else if (newPath.includes('subscriptionMgt')) {
      activeIndex.value = 'platformMgt-subscriptionMgt'
    } else if (newPath.includes('financialMgt')) {
      activeIndex.value = 'platformMgt-financialMgt'
    } else {
      activeIndex.value = menus.value.find((item) => item.enable)?.id
      changePath({ index: activeIndex.value })
    }
  },
  {
    deep: true,
    immediate: true
  }
)

async function changePath(key: { index: string }) {
  const matchMenu = menus.value.find((menu) => menu.id === key.index)
  if (matchMenu) {
    showContent.value = false
    await router.push(matchMenu.path)
  }
  showContent.value = true
}
</script>

<style lang="scss" scoped>
.content {
  width: 100%;
  height: calc(100% - 56px);
  margin-top: 56px;
  box-shadow: 0px -2px 4px 0px rgba(0, 0, 0, 0.1) inset;
  display: flex;

  .menu-content {
    width: 240px;
    .el-menu {
      &-item {
        &:hover {
          background: none;
          color: var(--el-menu-active-color);
        }
        &.is-active {
          padding: 0 12px;
          .menu-item {
            background: rgba(64, 158, 255, 0.1);
            border-radius: 8px;
            padding: 4px 16px;
            font-weight: 600;
            > label {
              font-weight: 600;
            }
          }
        }
      }
    }
  }

  .page-content {
    width: calc(100% - 240px);
    height: 100%;
  }

  .row {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    margin-left: 0 !important;
    margin-right: 0 !important;

    .col {
      padding: 0;
      height: 100%;
      width: 100%;
      padding: 0 !important;
      box-shadow: 0px 4px 12.6px -1px #00000040;
    }
  }

  .el-menu {
    width: 100%;
    height: 100%;

    .el-menu-item {
      padding: 0 16px !important;
      width: 100%;
      height: 48px;
      text-align: center;
      cursor: pointer;
      display: flex;
      align-items: center;
    }

    .menu-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 12px;
      padding-left: 16px;
      width: 100%;
      .icon-content {
        line-height: 32px;
        span {
          font-size: 24px;
        }
      }

      label {
        line-height: 24px;
        font-size: 16px;
        font-weight: 500;
      }
    }
  }
}
</style>
