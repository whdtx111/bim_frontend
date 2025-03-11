<template>
  <div class="role-mgt">
    <section class="h-full">
      <ElTabs
        v-model="tabs.active"
        tab-position="left"
        type="border-card"
        :before-leave="handleTabBeforeLeave"
        @tab-remove="handleTabRemove"
      >
        <ElTabPane
          v-for="{ name, label, icon, disabled, status } in tabs.list"
          :key="name"
          :name="name"
          :label="label"
          :disabled="!!disabled"
          :closable="ifHandle && status !== 1"
        >
          <template #label>
            <span class="flex items-center px-2">
              <i class="iconfont pr-1 text-lg" :class="icon"></i>
              <span>{{ label }}</span>
            </span>
          </template>
        </ElTabPane>
        <section class="permission-con" v-if="tabs.active">
          <div class="title-explain">
            <span>【无权限】隐藏入口模块丨【查看】仅查看丨【编辑】拥有编辑权限</span>
          </div>
          <div class="permission-list">
            <div
              class="permission-list-item"
              v-for="item in tabs.permissionList"
              :key="item.name"
            >
              <div class="title">{{ item.label }}</div>
              <ElRadioGroup
                v-model="item.value"
                size="default"
                @change="handleRolePermissionChange"
                :disabled="isPermissionDisabled"
              >
                <ElRadio
                  v-for="radioItem in item.list"
                  :key="radioItem.name"
                  :value="radioItem.value"
                  :disabled="item.disabled"
                >
                  {{ radioItem.label }}
                </ElRadio>
              </ElRadioGroup>
            </div>
          </div>
        </section>
        <section v-else>
          <ElEmpty description="暂无角色"></ElEmpty>
        </section>
      </ElTabs>
    </section>
  </div>
  <ProjectPageTeamDialogNewRoleAdd ref="roleAddRef" @success="handleSuccess" />
</template>

<script lang="tsx" setup>
import { ElButton } from 'element-plus'
import { useUserStore } from '~/store/user'
import { cloneDeep, head } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useTeamDialogInternals } from '~/lib/projects/composables/team'
import { useAppStore } from '~/lib/core/helpers/pinia'

const userStore = useUserStore()

const appStore = useAppStore()

const { activeUser } = useActiveUser() as any

const emits = defineEmits(['success'])
const props: any = defineProps({
  roleList: {
    type: Array
  },
  project: {
    type: Object
  }
})

const { collaboratorListItems, isOwner } = useTeamDialogInternals({
  props: toRefs(props)
})

const fetchService = new FetchService()

const roleAddRef = ref()
const tabs: any = ref({
  active: '',
  list: [],
  permissionList: cloneDeep(userStore.permissionList)
})

const ifShow = computed(() => {
  return (
    props.project.role === 'stream:owner' ||
    userStore.hasPermission(['permissionMgt:1,2'])
  )
})

const ifHandle = computed(() => {
  return (
    props.project.role === 'stream:owner' ||
    userStore.hasPermission(['permissionMgt:2'])
  )
})

const isPermissionDisabled = computed(() => {
  return (
    isPresetRole.value ||
    (userStore.hasPermission(['permissionMgt:1']) && !isOwner.value)
  )
})

const isPresetRole = computed(() => {
  const { active, list } = unref(tabs)
  return list.find((item: any) => item.name === active)?.status === 1
})

watch(
  () => props.roleList,
  (roleList: any) => {
    const { active } = unref(tabs)
    const defaultActive =
      roleList?.length > 0 ? active || head<any>(roleList)?.name : ''

    const list = ifHandle.value
      ? [...roleList, { label: '添加角色', name: 'addRole', icon: 'icon-jiahao' }]
      : roleList
    nextTick(() => {
      tabs.value = {
        ...unref(tabs),
        active: defaultActive,
        list
      }
      handleGetRolePermissionByRoleId(defaultActive)
    })
  },
  {
    immediate: true
  }
)
const handleTabBeforeLeave = (roleId: string) => {
  const stopSwitch = ['roleList', 'addRole'].includes(roleId)
  if (!stopSwitch) {
    handleGetRolePermissionByRoleId(roleId)
  } else {
    if (roleId === 'addRole') {
      roleAddRef.value.handleOpen()
    }
  }
  return !stopSwitch
}

const handleTabRemove = (roleId: string) => {
  const { list } = unref(tabs)
  const roleName = list?.find((item: any) => item.name === roleId)?.label
  ElMessageBox({
    title: '提示',
    message: () => {
      return (
        <>
          <div class="flex items-center">
            <div class="flex">
              <span>是否确认删除</span>
            </div>
            <ElButton type="text" class="!px-1" size="default">
              {roleName}
            </ElButton>
            <span>角色?</span>
          </div>
        </>
      )
    },
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    showCancelButton: true,
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      id: roleId
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/role/deleteRoleById.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
      emits('success')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleSuccess = (roleId: string) => {
  emits('success')
  handleBindPermissionByRoleId(roleId, true)
}

const handleRolePermissionChange = () => {
  const { active: roleId } = unref(tabs)
  handleBindPermissionByRoleId(roleId, false)
}

const handleBindPermissionByRoleId = async (roleId: string, isInit: boolean) => {
  const { permissionList } = unref(tabs)
  const roleAuthDetailVOList = cloneDeep(
    isInit ? userStore.permissionList : permissionList
  ).map((item: any) => {
    return {
      authName: item.name,
      authLevel: item.value
    }
  })
  const params = {
    roleId,
    modifyUser: unref(activeUser)?.name,
    streamId: appStore.projectId,
    roleAuthDetailVOList
  }
  const { success, msg } = (await fetchService.post(
    '/sp/role/addOrUpdateRoleAuth.do',
    params
  )) as any
  if (success) {
    //刷新权限
    await userStore.handleGetUserPermissionByUserId(activeUser.value?.id)
    ElMessage.success(isInit ? '权限新增成功' : '权限变更成功')
  }
}

const handleGetRolePermissionByRoleId = async (roleId: string) => {
  const params = {
    roleId
  }
  const { success, data } = (await fetchService.get(
    '/sp/role/getRoleAuthByRoleId.do',
    params
  )) as any
  const permClone = cloneDeep(userStore.permissionList)
  if (success) {
    tabs.value = {
      ...unref(tabs),
      permissionList: permClone.map((permItem: any) => {
        const { authLevel = '' } =
          data?.find((item: any) => permItem.name === item.authName) ?? {}
        permItem.value = authLevel
        //permItem.disabled = permItem.name === 'permissionMgt' ? isOwner.value : false
        return permItem
      })
    }
  }
}
</script>

<style scoped lang="scss">
.role-mgt {
  height: 100%;
  :deep .el-tabs {
    height: 100%;
    &__header {
      margin-bottom: 0;
      .el-tabs__nav {
        padding: 0;
      }
      .el-tabs__item {
        color: rgba(16, 24, 40, 1);
        &:hover {
          .is-icon-close {
            visibility: visible;
          }
        }
        .is-icon-close {
          visibility: hidden;
        }
        &[id='tab-roleList'] {
          cursor: text;
          color: rgba(71, 84, 103, 1);
          .is-icon-close {
            display: none;
          }
        }
        &[id='tab-addRole'] {
          cursor: pointer;
          color: var(--el-color-primary);
          .is-icon-close {
            display: none;
          }
        }
      }
    }
  }
  .permission-con {
    .title-explain {
      color: rgba(102, 112, 133, 1);
      font-size: 12px;
    }
    .permission-list {
      margin-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      &-item {
        .title {
          color: rgba(16, 24, 40, 1);
          font-size: 16px;
          font-weight: 500;
        }
      }
    }
  }
}
</style>
