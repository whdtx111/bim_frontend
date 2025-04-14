<template>
  <div class="h-full" v-loading="loading" v-if="loading"></div>
  <div v-else class="h-full">
    <UserSubscriptionPackage v-if="isEmpty(subscriptionInfo)" />
    <UserSubscriptionDetail :subscription-detail="subscriptionInfo" v-else />
  </div>
</template>
<script lang="ts" setup>
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

definePageMeta({
  layout: 'empty'
})

const loading = ref(true)
const subscriptionInfo = ref({})

const handleGetSubscriptionInfo = async () => {
  try {
    loading.value = true
    const params = {}
    const { success, data, msg } = (await fetchService.post(
      '/sp/subscription/getUserOrderDetailVO.do',
      params
    )) as any
    if (success) {
      subscriptionInfo.value = data
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  handleGetSubscriptionInfo()
})
</script>

<style scoped lang="scss"></style>
