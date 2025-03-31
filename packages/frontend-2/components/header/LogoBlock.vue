<template>
  <NuxtLink class="flex items-center" @click="handleGoHome">
    <img
      class="block w-[200px] max-w-none"
      :class="{ 'mr-2': !minimal, grayscale: active }"
      src="~~/assets/images/speckle_logo_big.png"
      alt="SMART LINK"
    />
  </NuxtLink>
</template>
<script setup lang="ts">
const router = useRouter()
const props = defineProps({
  minimal: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  isGoHome: {
    type: Boolean,
    default: true
  }
})

const handleGoHome = () => {
  if (props.isGoHome) {
    router.push('/')
  }
}
</script>
