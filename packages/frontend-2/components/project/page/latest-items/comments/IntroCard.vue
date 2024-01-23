<template>
  <div :class="['p-4', 'flex flex-col justify-center items-center space-y-8']">
    <!-- <div
      :class="`w-42 h-42 group transition-[margin-right] mr-0 hover:mr-12 ${
        small ? 'scale-75' : ''
      }`"
    >
      <template v-if="!isDarkTheme">
        <img
          src="~~/assets/images/discussions/d-w-1.png"
          class="opacity-80 w-36 h-auto shadow-md relative transition grayscale blur-[1px] group-hover:blur-[2px] group-hover:grayscale-0 group-hover:-translate-x-10 group-hover:-translate-y-3 group-hover:scale-105"
          alt="discussions image"
        />
        <img
          src="~~/assets/images/discussions/d-w-2.png"
          class="w-36 shadow-md relative ml-10 -mt-20 transition grayscale group-hover:grayscale-0 group-hover:translate-x-5 group-hover:scale-150 group-hover:shadow-xl"
          alt="discussions image"
        />
      </template>
      <template v-else>
        <img
          src="~~/assets/images/discussions/d-d-1.png"
          class="opacity-80 w-36 h-auto shadow-md relative transition grayscale blur-[1px] group-hover:blur-[2px] group-hover:grayscale-0 group-hover:-translate-x-10 group-hover:-translate-y-3 group-hover:scale-105"
          alt="discussions image"
        />
        <img
          src="~~/assets/images/discussions/d-d-2.png"
          class="w-36 shadow-md relative ml-10 -mt-20 transition grayscale group-hover:grayscale-0 group-hover:translate-x-5 group-hover:scale-150 group-hover:shadow-xl"
          alt="discussions image"
        />
      </template>
    </div> -->
    <!-- <div class="text-foreground text-center">
      <div>斑点允许实时讨论直接在您的3D模型。</div>
      <div v-if="!small" class="text-xs text-foreground-2">
        前往模型并立即开始协调!
      </div>
      <div v-else class="mt-2">
        <FormButton :icon-left="PlusIcon" @click="() => $emit('new-discussion')">
          新的讨论
        </FormButton>
      </div>
    </div> -->
  </div>
</template>
<script setup lang="ts">
// import { PlusIcon } from '@heroicons/vue/24/solid'
// import { useTheme } from '~~/lib/core/composables/theme'

defineEmits<{
  (e: 'new-discussion'): void
}>()

withDefaults(
  defineProps<{
    small?: boolean
  }>(),
  {
    small: false
  }
)

// const { isDarkTheme } = useTheme()
</script>
