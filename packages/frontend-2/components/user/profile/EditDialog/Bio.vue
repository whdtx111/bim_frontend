<template>
  <div class="flex flex-col space-y-4">
    <div class="h4 font-bold flex items-center space-x-2">
      <!-- <InformationCircleIcon class="w-6 h-6" /> -->
      <span>个人信息</span>
    </div>

    <div>
      <LazyUserAvatarEditor
        v-if="editMode"
        :user="user"
        @cancel="editMode = false"
        @save="editMode = false"
      />
    </div>
    <div class="flex flex-row space-x-4">
      <!-- <LazyUserAvatarEditor class="w-6/12 self-center" /> -->
      <UserAvatarEditable
        class="self-center"
        :user="user"
        v-model:editMode="editMode"
      />
      <div class="flex flex-col">
        <div class="flex flex-row space-x-4">
          <FormTextInput
            v-model="name"
            label="名称"
            name="name"
            placeholder="John Doe"
            show-label
            :rules="[isRequired, isStringOfLength({ maxLength: 512 })]"
            @change="save"
            wrapperClasses="flex flex-row items-center space-x-4"
            inputClasses="mb-2"
          />
          <FormTextInput
            v-model="company"
            label="公司"
            name="company"
            placeholder="有限公司的例子。"
            show-label
            :rules="[isStringOfLength({ maxLength: 512 })]"
            @change="save"
            wrapperClasses="flex flex-row items-center space-x-4"
            inputClasses="mb-2"
          />
        </div>
        <div class="bio">
          <FormTextInput
            v-model="bio"
            name="bio"
            label="个人信息"
            show-label
            placeholder="告诉每个人一点关于你自己的事情!"
            :rules="[isStringOfLength({ maxLength: 2048 })]"
            @change="save"
            wrapperClasses="flex flex-row items-center space-x-4"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { InformationCircleIcon } from '@heroicons/vue/24/outline'
import { UserIcon, BriefcaseIcon } from '@heroicons/vue/24/solid'
import { debounce } from 'lodash-es'
import { graphql } from '~~/lib/common/generated/gql'
import {
  UserProfileEditDialogBio_UserFragment,
  UserUpdateInput
} from '~~/lib/common/generated/gql/graphql'
import { isRequired, isStringOfLength } from '~~/lib/common/helpers/validation'
import { useUpdateUserProfile } from '~~/lib/user/composables/management'

graphql(`
  fragment UserProfileEditDialogBio_User on User {
    id
    name
    company
    bio
    ...UserAvatarEditable_User
  }
`)

const props = defineProps<{
  user: UserProfileEditDialogBio_UserFragment
}>()

const { mutate } = useUpdateUserProfile()

const name = ref('')
const company = ref('')
const bio = ref('')

const editMode = ref(false)

const save = async () => {
  debouncedSave.cancel()
  const input: UserUpdateInput = {}
  if (name.value !== props.user.name) input.name = name.value
  if (company.value !== props.user.company) input.company = company.value
  if (bio.value !== props.user.bio) input.bio = bio.value
  if (!Object.values(input).length) return

  await mutate(input)
}
const debouncedSave = debounce(save, 1000)

watch(
  () => props.user,
  (user) => {
    name.value = user.name
    company.value = user.company || ''
    bio.value = user.bio || ''
  },
  { deep: true, immediate: true }
)

watch(() => [name.value, company.value, bio.value], debouncedSave)
</script>

<style scoped>
:deep() {
  .bio {
    .relative {
      flex: 1;
    }
  }
}
</style>
