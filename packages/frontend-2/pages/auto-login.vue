<template>
  <div class="flex min-h-screen items-center justify-center">
    <div class="text-center">
      <h1 class="text-xl mb-4">登录中...</h1>
      <div v-if="error" class="text-red-500">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthManager } from '~~/lib/auth/composables/auth'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { ensureError } from '@speckle/shared'

const { loginWithServer } = useAuthManager()
const { triggerNotification } = useGlobalToast()
const error = ref('')

// 生成10位随机字符串（仅包含小写字母和数字）
function generateChallenge() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from(
    { length: 10 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('')
}

onMounted(async () => {
  try {
    const credentials = {
      email: 'qingyixiangmu@smartlinks.com', // 替换为实际的邮箱
      password: 'qingyixiangmu@smartlinks.com',        // 替换为实际的密码
      challenge: generateChallenge()
    }

    await loginWithServer(credentials)
    
    // 登录成功后的跳转
    const router = useRouter()
    router.push('/')  // 替换为你想要跳转的路径
  } catch (e) {
    const err = ensureError(e)
    error.value = err.message
    triggerNotification({
      type: ToastNotificationType.Danger,
      title: '登录失败',
      description: err.message
    })
  }
})
</script> 