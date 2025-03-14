<template>
  <ElDialog
    v-model="isOpen"
    title="管理项目"
    class="dialog project-mgt"
    width="600"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
  >
    <section class="tab">
      <ElTabs v-model="tabs.active">
        <ElTabPane
          v-for="{ name, label, icon } in tabs.list"
          :key="name"
          :name="name"
          :label="label"
        >
          <template #label>
            <span class="flex items-center px-2">
              <i class="iconfont pr-1 text-lg" :class="icon"></i>
              <span>{{ label }}</span>
            </span>
          </template>
        </ElTabPane>
      </ElTabs>
    </section>
    <section v-show="tabs.active === 'personMgt'" class="person-mgt">
      <section class="flex gap-4 px-4 items-center">
        <ElAutocomplete
          v-model="form.userSearch"
          placeholder="搜索用户名或电子邮件"
          size="large"
          class="flex-1 input-select"
          clearable
          value-key="name"
          :trigger-on-focus="false"
          :fetch-suggestions="handleGetUserSearchList"
          @select="handleSelectUser"
        >
          <template #prefix v-if="form.userSearch && form.userSelect?.avatar">
            <ElAvatar :src="form.userSelect?.avatar" size="small"></ElAvatar>
          </template>
          <template #suffix v-if="form.roleList?.length">
            <ProjectPageTeamDialogNewRoleSelect
              v-model:role="form.role"
              :role-list="form.roleList"
              hide-remove
              v-if="ifHandle"
            />
          </template>
          <template #default="{ item }">
            <div class="flex items-center gap-2">
              <ElAvatar :src="item.avatar" size="small"></ElAvatar>
              <div>
                {{ item.name }}
              </div>
            </div>
          </template>
        </ElAutocomplete>
        <ElButton
          type="primary"
          size="large"
          @click="onInviteUser"
          :loading="loading"
          :disabled="!form.userSearch"
          v-if="ifHandle"
        >
          发送邀请
        </ElButton>
      </section>
      <section class="user-list" v-loading="loading">
        <ElScrollbar>
          <template v-if="form.userList?.length">
            <div
              class="user-list-item"
              v-for="userListItem in form.userList"
              :key="userListItem.id"
            >
              <div class="user">
                <ElAvatar :src="userListItem.avatar" class="user-avatar"></ElAvatar>
                <div class="user-info">
                  <span class="name">{{ userListItem.name }}</span>
                  <span class="email">{{ userListItem.email }}</span>
                </div>
              </div>
              <div class="role">
                <span v-if="handleIsOwner(userListItem.id)">
                  <ElTag type="primary" size="default">拥有者</ElTag>
                </span>
                <ProjectPageTeamDialogNewRoleSelect
                  v-else
                  v-model:role="userListItem.roleId"
                  :role-list="form.roleList"
                  class="!w-[140px]"
                  hide-remove
                  @change="handleBindRoleByUserId(userListItem, false)"
                  v-if="ifShow && form.roleList?.length"
                  :disabled="userStore.hasPermission(['permissionMgt:1'])"
                />
              </div>
            </div>
          </template>
          <ElEmpty description="暂无人员列表" v-else></ElEmpty>
        </ElScrollbar>
        <div class="del" v-if="isOwner">
          <ElButton
            type="danger"
            link
            icon="Delete"
            size="default"
            @click="handleDelProject"
          >
            删除项目
          </ElButton>
        </div>
      </section>
    </section>
    <section v-show="tabs.active === 'roleMgt'" class="h-full">
      <ProjectPageTeamDialogNewRoleMgt
        :project="project"
        :role-list="form.roleList"
        @success="handleGetRoleList"
      />
    </section>
  </ElDialog>
</template>

<script lang="tsx" setup>
import {
  Project,
  ProjectInviteCreateInput,
  ProjectPageTeamDialogFragment
} from '~/lib/common/generated/gql/graphql'
import { FetchService } from '~/lib/server/fetch/service'
import { debounce, head, isArray, isEmpty, isString } from 'lodash-es'
import { useTeamDialogInternals } from '~/lib/projects/composables/team'
import {
  ProjectCollaboratorListItem,
  roleSelectItems
} from '~/lib/projects/helpers/components'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { Nullable, Roles, StreamRoles } from '@speckle/shared'
import {
  getCacheId,
  getObjectReference,
  modifyObjectFields
} from '~/lib/common/helpers/graphql'
import { useApolloClient } from '@vue/apollo-composable'
import {
  useCancelProjectInvite,
  useDeleteProject,
  useInviteUserToProject,
  useUpdateUserRole
} from '~/lib/projects/composables/projectManagement'
import { useMixpanel } from '~/lib/core/composables/mp'
import { isEmail } from '~/lib/common/helpers/validation'
import { useRouter } from 'vue-router'
import { useUserStore } from '~/store/user'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useNavigateToHome } from '~/lib/common/helpers/route'
const fetchService = new FetchService()

const emits = defineEmits<{
  (e: 'update:open', v: boolean): void
}>()

const props = defineProps<{
  open: boolean
  project: ProjectPageTeamDialogFragment
}>()

const userStore = useUserStore()
const mp = useMixpanel()
const appStore = useAppStore()
const { activeUser } = useActiveUser()
const apollo = useApolloClient().client
const updateRole = useUpdateUserRole()
const cancelInvite = useCancelProjectInvite()

const createInvite = useInviteUserToProject()

const deleteProject = useDeleteProject()

const navigateHome = useNavigateToHome()

const { collaboratorListItems, isOwner } = useTeamDialogInternals({
  props: toRefs(props)
})

const { currentRoute } = useRouter()

const tabs = ref({
  active: 'personMgt',
  list: [
    { label: '人员管理', name: 'personMgt', icon: 'icon-quanxian' },
    { label: '角色管理', name: 'roleMgt', icon: 'icon-jiaoseguanli' }
  ]
})

const form: any = ref({
  userSearch: '',
  userSearchList: [],
  userSelect: {},
  userList: [],
  role: '',
  roleList: []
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

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emits('update:open', newVal)
})

const loading = ref(false)

watch(
  () => isOpen.value,
  (visible) => {
    if (visible) {
      handleGetUserList()
      handleGetRoleList()
    }
  }
)

const handleIsOwner = (userId: string) => {
  const { role } = collaboratorListItems.value.find(
    (item: any) => item.user.id === userId
  )
  return role === Roles.Stream.Owner
}

const handleDelProject = () => {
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
              {props.project.name}
            </ElButton>
            <span>项目?</span>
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
    if (!isOwner.value) return
    await deleteProject(props.project.id, { goHome: false })
    mp.track('Stream Action', { type: 'action', name: 'delete' })
    const params = {
      streamId: props.project.id
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/role/deleteStreamRoles.do',
      params
    )) as any
    if (success) {
      await navigateHome()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleGetUserSearchList = async (str: string, cb: (arg: any) => void) => {
  try {
    const params = {
      str
    }
    const { success, data } = (await fetchService.get(
      '/sp/user/userByPhoneNameEmail',
      params
    )) as any
    if (success) {
      form.value = {
        ...unref(form),
        userSearchList: data ?? []
      }
      cb(data ?? [])
    }
  } finally {
  }
}

const handleGetUserList = async () => {
  try {
    loading.value = true
    const params = {
      streamId: currentRoute.value.params.id
    }
    const { success, data } = (await fetchService.get(
      '/sp/role/getUserByStreamId.do',
      params
    )) as any
    if (success) {
      form.value = {
        ...unref(form),
        userList: (data ?? []).map((item: any) => {
          item.roleId = item.roleId || head(item.roleIds)
          return item
        })
      }
    }
  } finally {
    loading.value = false
  }
}

const handleGetRoleList = async () => {
  const params = {
    modifyUser: unref(activeUser)?.name,
    streamId: props.project.id
  }
  const { success, data } = (await fetchService.get(
    '/sp/role/getRoleList.do',
    params
  )) as any
  if (success) {
    const { roleId = '' } = head(isEmpty(data ?? []) ? [{}] : data ?? [{}])
    form.value = {
      ...unref(form),
      role: roleId,
      roleList:
        data?.map((item: any) => {
          return {
            ...item,
            name: item.roleId,
            label: item.roleName
          }
        }) ?? []
    }
  }
}

const handleSelectUser = (userSelect: Record<string, any>) => {
  form.value = {
    ...unref(form),
    userSelect
  }
}

const isValidEmail = (val: string) =>
  isEmail(val || '', {
    field: '',
    value: '',
    form: {}
  }) === true

const handleBindRoleByUserId = async ({ id, roleId }, isInit: Boolean) => {
  const params = {
    userId: id,
    roleId,
    streamId: props.project.id
  }
  const { success, data } = (await fetchService.post(
    '/sp/role/updateRole.do',
    params
  )) as any
  if (success) {
    if (!isInit) {
      ElMessage.success('角色修改成功')
    }
  }
}

const onInviteUser = async () => {
  const { userSelect, role } = unref(form)
  const users = isArray(userSelect) ? userSelect : [userSelect]
  const inputs: ProjectInviteCreateInput[] = users
    .filter((u) => (isString(u) ? isValidEmail(u) : u))
    .map((u) => ({
      role: role.value,
      ...(isString(u)
        ? {
            email: u
          }
        : {
            userId: u.id
          })
    }))
  if (!inputs.length) return

  const isEmail = !!inputs.find((u) => !!u.email)

  // Invite email
  loading.value = true
  await createInvite(props.project.id, inputs)
  await handleBindRoleByUserId({ id: userSelect.id, roleId: role }, true)
  mp.track('Invite Action', {
    type: 'project invite',
    name: 'send',
    multiple: inputs.length !== 1,
    count: inputs.length,
    hasProject: true,
    to: isEmail ? 'email' : 'existing user'
  })
  loading.value = false
  form.value = {
    ...unref(form),
    userSearch: '',
    userSelect: {},
    userSearchList: []
  }
}

onMounted(() => {
  handleGetUserList()
  handleGetRoleList()
})
</script>

<style lang="scss">
.project-mgt {
  padding: var(--el-dialog-padding-primary) 0 0 0;
  .el-dialog__header {
    padding: 0 var(--el-dialog-padding-primary);
  }
  .el-dialog__body {
    height: 500px;
  }
  .el-tabs {
    &__header {
      margin-bottom: 0;
      .el-tabs__nav {
        padding: 0 var(--el-dialog-padding-primary);
      }
    }
  }
  .input-select {
    .el-input__suffix-inner {
      width: 140px;
      .el-input__clear {
        position: absolute;
        right: 140px;
      }
    }
  }
  .person-mgt {
    margin-top: 8px;
    height: calc(100% - 39px - 8px - 50px);
    .user-list {
      padding: 8px 16px 0 16px;
      height: calc(100% - 40px);
      &-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .user {
          display: flex;
          align-items: center;
          gap: 12px;
          &-avatar {
            width: 40px;
            height: 40px;
          }
          &-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
            font-weight: 600;
            color: rgba(0, 0, 0, 1);
            .name {
              font-size: 16px;
            }
            .email {
              font-size: 12px;
              color: rgba(102, 112, 133, 1);
            }
          }
        }
        :deep .role {
        }
        margin-bottom: 8px;
      }
      .del {
        position: absolute;
        bottom: 0;
        width: 100%;
        height: 50px;
        left: 0;
        background: #fff;
        padding-left: 16px;
        display: flex;
      }
    }
  }
}
</style>
