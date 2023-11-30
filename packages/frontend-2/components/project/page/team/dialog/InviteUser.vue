<template>
  <div class="flex flex-col space-y-4">
    <div class="h4 font-bold flex items-center space-x-2">
      <UserPlusIcon class="w-6 h-6" />
      <span>邀请</span>
    </div>
    <div class="flex flex-col space-y-4">
      <FormTextInput
        v-model="search"
        name="search"
        size="xl"
        placeholder="搜索用户名或手机号或电子邮件"
        input-classes="pr-[100px]"
        @input="onInput"
      >
        <template #input-right>
          <div class="absolute inset-y-0 right-0 flex items-center pr-2">
            <ProjectPageTeamPermissionSelect v-model="role" hide-remove />
          </div>
        </template>
      </FormTextInput>
      <div v-if="searchUsers.length || selectedEmails" class="flex flex-col space-y-4">
        <template v-if="searchUsers.length">
          <template v-for="user in searchUsers" :key="user.id">
            <div class="flex items-center space-x-2">
              <UserAvatar :user="user" />
              <span class="grow truncate">{{ user.name }}</span>
              <FormButton :disabled="loading" @click="onInviteUser(user)">
                邀请
              </FormButton>
            </div>
          </template>
        </template>
        <template v-else-if="selectedEmails?.length">
          <div class="flex items-center space-x-2">
            <UserAvatar />
            <span class="grow truncate">{{ selectedEmails.join(', ') }}</span>
            <FormButton
              :disabled="loading"
              @click="() => onInviteUser(selectedEmails || [])"
            >
              邀请
            </FormButton>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Roles } from '@speckle/shared'
import { Get } from 'type-fest'
import { userByPhoneNameEmail } from '~~/lib/common/composables/users'
import {
  ProjectInviteCreateInput,
  ProjectPageTeamDialogFragment
} from '~~/lib/common/generated/gql/graphql'
import { SetFullyRequired } from '~~/lib/common/helpers/type'
import { isEmail } from '~~/lib/common/helpers/validation'
import { isArray, isString } from 'lodash-es'
import { useInviteUserToProject } from '~~/lib/projects/composables/projectManagement'
import { useTeamDialogInternals } from '~~/lib/projects/composables/team'
import { UserPlusIcon } from '@heroicons/vue/24/solid'
import { useMixpanel } from '~~/lib/core/composables/mp'

type InvitableUser = NonNullable<Get<typeof searchUsers.value, '[0]'>> | string

const props = defineProps<{
  project: ProjectPageTeamDialogFragment
}>()

const loading = ref(false)
const search = ref('')
const role = ref(Roles.Stream.Contributor)
const userSearchList = ref([])

const createInvite = useInviteUserToProject()

let timer: NodeJS.Timeout //声明一个变量来接收延时器 初始值为null

const isNonEmptyString = (str: string) => {
  return str && str.trim().length > 0
}
const onInput = async (args: any) => {
  if (!isNonEmptyString(args.value)) {
    userSearchList.value = []
    // 空数据时停止
    clearTimeout(timer)
    return
  }
  clearTimeout(timer)
  timer = setTimeout(async () => {
    const { code, data } = await userByPhoneNameEmail({
      str: args.value.trim()
    })
    if (code === 200) {
      userSearchList.value = data
    } else {
      userSearchList.value = []
    }
  }, 1000)
}

const { collaboratorListItems } = useTeamDialogInternals({
  props: toRefs(props)
})

const searchUsers = computed(() => {
  const searchResults: any = userSearchList.value || []
  const collaboratorIds = new Set(
    collaboratorListItems.value
      .filter((i): i is SetFullyRequired<typeof i, 'user'> => !!i.user?.id)
      .map((t) => t.user.id)
  )
  return searchResults.filter((r: { id: string }) => !collaboratorIds.has(r.id))
})

const isValidEmail = (val: string) =>
  isEmail(val || '', {
    field: '',
    value: '',
    form: {}
  }) === true
    ? true
    : false

const mp = useMixpanel()
const onInviteUser = async (user: InvitableUser | InvitableUser[]) => {
  const users = isArray(user) ? user : [user]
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

  mp.track('Invite Action', {
    type: 'project invite',
    name: 'send',
    multiple: inputs.length !== 1,
    count: inputs.length,
    hasProject: true,
    to: isEmail ? 'email' : 'existing user'
  })

  loading.value = false
}

const selectedEmails = computed(() => {
  const query = search.value || ''
  if (isValidEmail(query)) return [query]

  const multipleEmails = query.split(',').map((i) => i.trim())
  const validEmails = multipleEmails.filter((e) => isValidEmail(e))
  return validEmails.length ? validEmails : null
})
</script>
