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
    const route = useRoute()
    const base64Param = route.query.data as string

    if (!base64Param) {
      throw new Error('缺少必要的参数')
    }

    // 解码 base64
    const decodedString = atob(base64Param)
    const { email, password, url } = JSON.parse(decodedString)

    const credentials = {
      email,
      password,
      challenge: generateChallenge()
    }

    await loginWithServer(credentials)
    
    // 登录成功后跳转到解码得到的 url
    const router = useRouter()
    router.push(url)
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