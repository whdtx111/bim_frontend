<template>
  <LayoutPanel form class="mx-auto max-w-screen-md" @submit="onSubmit">
    <template #header>
      <span class="h5 font-medium leading-7">重置您的帐户密码</span>
    </template>
    <template #default>
      <div class="flex flex-col space-y-8">
        <div>
          输入您使用的电子邮件地址，以便我们验证您的帐户。
          我们将发送关于如何重置密码的说明。
        </div>
        <div>
          <FormTextInput
            name="resetEmail"
            type="email"
            placeholder="email@example.com"
            :rules="emailRules"
          />
        </div>
      </div>
    </template>
    <template #footer>
      <FormButton submit full-width :disabled="loading">发送重置邮件</FormButton>
    </template>
  </LayoutPanel>
</template>
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { usePasswordReset } from '~~/lib/auth/composables/passwordReset'
import { isEmail, isRequired } from '~~/lib/common/helpers/validation'

type FormValues = { resetEmail: string }

const { handleSubmit } = useForm<FormValues>()
const { sendResetEmail } = usePasswordReset()

const emailRules = [isEmail, isRequired]
const loading = ref(false)

const onSubmit = handleSubmit(
  async ({ resetEmail }) => await sendResetEmail(resetEmail)
)
</script>
