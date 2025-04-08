<template>
  <UserSubscriptionPackage v-if="!isEmpty(subscriptionInfo)" />
  <UserSubscriptionDetail v-else />
</template>
<script lang="ts" setup>
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

definePageMeta({
  layout: 'empty'
})

const subscriptionInfo = ref({})

const handleGetSubscriptionInfo = async () => {
  const params = {
    str: ''
  }
  const { success, data } = (await fetchService.get(
    '/sp/user/userByPhoneNameEmail',
    params
  )) as any
  if (success) {
    subscriptionInfo.value = data
  }
}

onMounted(() => {
  //handleGetSubscriptionInfo()
})
</script>

<style scoped lang="scss"></style>
