<template>
  <form @submit="onSubmit">
    <div class="flex flex-col space-y-2">
      <FormTextInput
        name="email"
        label="电话号码"
        placeholder="输入您的电话"
        size="xl"
        show-label
        :disabled="loading"
        auto-focus
      />
      <FormTextInput
        type="password"
        name="password"
        label="密码"
        placeholder="输入您的密码"
        size="xl"
        :rules="passwordRules"
        show-label
        :disabled="loading"
      />
    </div>
    <div class="mt-1">
      <!-- <CommonTextLink :to="forgottenPasswordRoute" size="sm">
        Forgot your password?
      </CommonTextLink> -->
    </div>
    <FormButton submit full-width class="my-8" :disabled="loading">Log in</FormButton>
    <!-- <div class="text-center">
      <span class="mr-2">Don't have an account?</span>
      <CommonTextLink :to="finalRegisterRoute" :icon-right="ArrowRightIcon">
        Register
      </CommonTextLink>
    </div> -->
  </form>
</template>
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { isRequired } from '~~/lib/common/helpers/validation'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { ensureError } from '@speckle/shared'
import { useAuthManager } from '~~/lib/auth/composables/auth'
// import { registerRoute } from '~~/lib/common/helpers/route'
// import { ArrowRightIcon } from '@heroicons/vue/20/solid'

type FormValues = { email: string; password: string }

const props = defineProps<{
  challenge: string
}>()

const { handleSubmit } = useForm<FormValues>()

const loading = ref(false)
const passwordRules = [isRequired]

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { loginWithServer, loginWithEmail, inviteToken } = useAuthManager()
const { triggerNotification } = useGlobalToast()
// const router = useRouter()

// const finalRegisterRoute = computed(() => {
//   const result = router.resolve({
//     path: registerRoute,
//     query: inviteToken.value ? { token: inviteToken.value } : {}
//   })
//   return result.fullPath
// })

const onSubmit = handleSubmit(async ({ email, password }) => {
  try {
    loading.value = true
    await loginWithServer({ email, password, challenge: props.challenge })
  } catch (e) {
    triggerNotification({
      type: ToastNotificationType.Danger,
      title: 'Login failed',
      description: `${ensureError(e).message}`
    })
  } finally {
    loading.value = false
  }
})
</script>
