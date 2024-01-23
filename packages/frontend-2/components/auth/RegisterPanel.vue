<template>
  <LayoutPanel fancy-glow no-shadow class="max-w-lg mx-auto w-full">
    <div class="space-y-4">
      <div class="flex flex-col items-center space-y-2">
        <h1
          class="h3 text-center font-bold bg-gradient-to-r py-1 from-blue-500 via-blue-400 to-blue-600 inline-block text-transparent bg-clip-text"
        >
          创建您的帐户
        </h1>
        <h2 class="text-center text-foreground-2">
          3D的互操作性、协作和自动化
        </h2>
      </div>
      <template v-if="isInviteOnly && !inviteToken">
        <div class="flex space-x-2 items-center">
          <ExclamationTriangleIcon class="h-8 w-8 text-warning" />
          <div>
            此服务器仅限邀请。如果您已收到邀请邮件，请按照上面的说明去做。
          </div>
        </div>
        <div class="flex space-x-2 items-center justify-center">
          <span>已经有账户了吗?</span>
          <CommonTextLink :to="loginRoute">登录</CommonTextLink>
        </div>
      </template>
      <template v-else>
        <AuthThirdPartyLoginBlock
          v-if="serverInfo && hasThirdPartyStrategies"
          :server-info="serverInfo"
          :challenge="challenge"
          :app-id="appId"
        />
        <div>
          <div
            v-if="hasThirdPartyStrategies"
            class="text-center label text-foreground-2 mb-3 text-xs font-normal"
          >
            或者注册你的电子邮件
          </div>
          <AuthRegisterWithEmailBlock
            v-if="serverInfo && hasLocalStrategy"
            :challenge="challenge"
            :server-info="serverInfo"
          />
        </div>
      </template>
    </div>
  </LayoutPanel>
</template>
<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable'
import { AuthStrategy } from '~~/lib/auth/helpers/strategies'
import { useLoginOrRegisterUtils } from '~~/lib/auth/composables/auth'
import { loginServerInfoQuery } from '~~/lib/auth/graphql/queries'
import { graphql } from '~~/lib/common/generated/gql'
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import { loginRoute } from '~~/lib/common/helpers/route'

graphql(`
  fragment AuthRegisterPanelServerInfo on ServerInfo {
    inviteOnly
  }
`)

const newsletterConsent = ref(false)

provide('newsletterconsent', newsletterConsent)

const { result } = useQuery(loginServerInfoQuery)
const { appId, challenge, inviteToken } = useLoginOrRegisterUtils()

const serverInfo = computed(() => result.value?.serverInfo)
const hasLocalStrategy = computed(() =>
  (serverInfo.value?.authStrategies || []).some((s) => s.id === AuthStrategy.Local)
)

const hasThirdPartyStrategies = computed(() =>
  (serverInfo.value?.authStrategies || []).some((s) => s.id !== AuthStrategy.Local)
)

const isInviteOnly = computed(() => !!serverInfo.value?.inviteOnly)
</script>
