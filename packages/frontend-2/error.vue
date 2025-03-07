<!-- eslint-disable vue/no-v-html -->
<template>
  <div id="smartlink" class="bg-foundation-page text-foreground h-full">
    <NuxtLayout name="default">
      <div class="flex flex-col items-center error">
        <ErrorPageProjectInviteBanner />
        <h1 class="h1 font-bold">{{ error.statusCode || 500 }}</h1>
        <h2 class="h3 text-foreground-2">{{ capitalize(error.message || '') }}</h2>
        <div v-if="isDev && error.stack" v-html="error.stack" />
        <el-empty :image="ErrorEmpty">
          <template #description>尚未登录，为获得完整的服务体验，请先登录账号</template>
          <FormButton :to="loginRoute" size="lg">前往登录</FormButton>
        </el-empty>
      </div>
    </NuxtLayout>
    <SingletonManagers />
  </div>
</template>
<script setup lang="ts">
import { NuxtError } from '#app'
import { capitalize } from 'lodash-es'
import { loginRoute } from './lib/common/helpers/route'
import ErrorEmpty from '~/assets/images/error-empty.png'
/**
 * Any errors thrown while rendering this page will cause Nuxt to revert to the default
 * error page
 */

const props = defineProps<{
  error: NuxtError
}>()

useHead({
  title: computed(() => `${props.error.statusCode} - ${props.error.message}`),
  bodyAttrs: {
    class: 'simple-scrollbar bg-foundation-page text-foreground'
  }
})

const isDev = ref(process.dev)
</script>
<style lang="scss" scoped>
.error {
  height: 100%;
  padding-top: 56px;
  gap: 12px;
}
</style>
