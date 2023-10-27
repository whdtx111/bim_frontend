<template>
  <LayoutDisclosure title="更改密码" :icon="LockClosedIcon">
    <div class="flex flex-col space-y-4">
      <div>
        按下面的按钮开始密码重置过程。您将收到一封电子邮件，
        它将包括关于如何重置您的密码的进一步说明
      </div>
      <div class="flex justify-end">
        <FormButton size="sm" @click="onClick">重置密码</FormButton>
      </div>
    </div>
  </LayoutDisclosure>
</template>
<script setup lang="ts">
import { LockClosedIcon } from '@heroicons/vue/24/outline'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { usePasswordReset } from '~~/lib/auth/composables/passwordReset'

const { activeUser } = useActiveUser()
const { sendResetEmail } = usePasswordReset()

const onClick = async () => {
  const email = activeUser.value?.email
  if (!email) return
  await sendResetEmail(email)
}
</script>
