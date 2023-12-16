<template>
  <div class="flex justify-center">
    <!-- <LazyUserAvatarEditor
      v-if="editMode"
      :user="user"
      @cancel="editMode = false"
      @save="editMode = false"
    /> -->
    <div class="relative group">
      <UserAvatar :user="user" size="xl" />
      <div
        class="opacity-0 transition-all absolute group-hover:opacity-100 inset-0 flex items-end justify-center bottom-4"
      >
        <FormButton color="secondary" size="xs" @click="clickEditMode">更改</FormButton>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { UserAvatarEditable_UserFragment } from '~~/lib/common/generated/gql/graphql'

const props = withDefaults(
  defineProps<{
    editMode: boolean,
    user: UserAvatarEditable_UserFragment
  }>(),
  { editMode: false }
)

graphql(`
  fragment UserAvatarEditable_User on User {
    id
    avatar
    ...ActiveUserAvatar
  }
`)


const emit = defineEmits<{
  (e: 'update:editMode', val: boolean): void
}>()

const clickEditMode = () => {
  emit('update:editMode', true)
}

</script>
