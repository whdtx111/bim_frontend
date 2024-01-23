<template>
  <LayoutDisclosure title="删除账户" :icon="TrashIcon" color="danger">
    <form class="flex flex-col space-y-4" @submit="onDelete">
      <div>
        此操作不能撤消。我们将删除所有您是唯一的项目所有者，以及任何相关数据
        <br />
        要删除您的帐户，请键入
        <HelpText :text="emailPlaceholder">电子邮件地址</HelpText>
        然后按下按钮。
      </div>
      <div class="flex space-x-2">
        <FormTextInput
          name="deleteEmail"
          label="您的电子邮件地址"
          size="sm"
          :placeholder="emailPlaceholder"
          full-width
          validate-on-mount
          validate-on-value-update
          hide-error-message
          :rules="[stringMatchesEmail]"
        />
        <FormButton
          color="danger"
          size="sm"
          submit
          :disabled="!!Object.values(errors).length || loading"
          class="w-16"
        >
          删除
        </FormButton>
      </div>
    </form>
  </LayoutDisclosure>
</template>
<script setup lang="ts">
import { TrashIcon } from '@heroicons/vue/24/outline'
import { GenericValidateFunction, useForm } from 'vee-validate'
import { graphql } from '~~/lib/common/generated/gql'
import { UserProfileEditDialogDeleteAccount_UserFragment } from '~~/lib/common/generated/gql/graphql'
import { useDeleteAccount } from '~~/lib/user/composables/management'

graphql(`
  fragment UserProfileEditDialogDeleteAccount_User on User {
    id
    email
  }
`)

const stringMatchesEmail: GenericValidateFunction<string> = (val: string) => {
  return (val || '').toLowerCase() === (props.user.email || '').toLowerCase()
    ? true
    : 'Value must match the email exactly'
}

const emit = defineEmits<{
  (e: 'deleted'): void
}>()

const props = defineProps<{
  user: UserProfileEditDialogDeleteAccount_UserFragment
}>()

const { handleSubmit, errors } = useForm<{ deleteEmail: string }>()
const { mutate, loading } = useDeleteAccount()

const emailPlaceholder = computed(() => props.user.email || 'example@example.com')

const onDelete = handleSubmit(async (values) => {
  const isDeleted = await mutate({
    email: values.deleteEmail
  })
  if (isDeleted) emit('deleted')
})
</script>
