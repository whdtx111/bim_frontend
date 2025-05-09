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
import { useActiveUser } from '~/lib/auth/composables/activeUser'
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

const activeIndex = ref<string>('')
const showContent = ref<boolean>(true)

/*definePageMeta({
  permissionCodes: ['resourceSpace:1,2'],
  middleware: 'auth'
})*/

const menus = ref([
  {
    name: '资源空间',
    path: '/resourceSpace/home',
    id: 'resourceSpace-home',
    icon: 'icon-shujuziyuan',
    enable: true
  },
  {
    name: '属性字典',
    path: '/resourceSpace/property',
    id: 'resourceSpace-property',
    icon: 'icon-shuxingzidian',
    enable: true
  },
  {
    name: '分类编码',
    path: '/resourceSpace/classify-code/code',
    id: 'resourceSpace-code',
    icon: 'icon-fenleibianma',
    enable: true
  },
  {
    name: 'EBS字典',
    path: '/resourceSpace/ebsDict',
    id: 'resourceSpace-ebsDict',
    icon: 'icon-EBSzidian',
    enable: true
  },
  {
    name: '数据字典',
    path: '/resourceSpace/simatincDic',
    id: 'resourceSpace-simatincDic',
    icon: 'icon-bianmazidian',
    enable: true
  },
  {
    name: '构件库',
    path: '/resourceSpace/assetLibrary',
    id: 'resourceSpace-assetLibrary',
    icon: 'icon-goujianku',
    enable: true
  },
  {
    name: '规则库',
    path: '/resourceSpace/ruleLibrary',
    id: 'resourceSpace-ruleLibrary',
    icon: 'icon-goujianku',
    enable: true
  }
])

onMounted(() => {
  let matchMenu
  if (route.path === '/resourceSpace') {
    matchMenu = menus.value[0]
  } else {
    matchMenu = menus.value.find((menu) => route.path === menu.path)
  }
  matchMenu && router.push(matchMenu.path)
})

watch(
  () => route.path,
  (newPath, path) => {
    if (newPath.includes('ebs') || newPath.includes('wbs')) {
      activeIndex.value = 'resourceSpace-ebsDict'
    } else if (newPath.includes('property')) {
      activeIndex.value = 'resourceSpace-property'
    } else if (newPath.includes('code')) {
      activeIndex.value = 'resourceSpace-code'
    } else if (newPath.includes('simatincDic')) {
      activeIndex.value = 'resourceSpace-simatincDic'
    } else if (newPath.includes('home')) {
      activeIndex.value = 'resourceSpace-home'
    } else if (newPath.includes('assetLibrary')) {
      activeIndex.value = 'resourceSpace-assetLibrary'
    } else if (newPath.includes('ruleLibrary')) {
      activeIndex.value = 'resourceSpace-ruleLibrary'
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
    width: 64px;
  }

  .page-content {
    width: calc(100% - 64px);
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
      padding: 4px !important;
      width: 100%;
      height: fit-content;
      text-align: center;
      display: block;
      cursor: pointer;
    }

    .menu-item {
      display: flex;
      flex-direction: column;

      .icon-content {
        line-height: 32px;
        span {
          font-size: 24px;
        }
      }

      label {
        line-height: 24px;
        font-size: 12px;
      }
    }
  }
}
</style>
