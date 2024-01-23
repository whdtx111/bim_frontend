<template>
  <div class="h-96 flex justify-center flex-col">
    <div class="w-full flex align-center justify-center animate-pulse">
      <img
        src="~~/assets/images/boxes/empty.png"
        alt="No search results found image"
        class="h-32"
      />
    </div>
    <h2 class="block font-bold leading-8 text-center p-2 h3">
      创建您的第一个项目!
    </h2>
    <h4 class="block font-normal leading-8 text-center p-2">
      项目是您的模型及其版本所在的地方。
    </h4>
    <div class="text-center space-y-4">
      <FormButton size="xl" class="shadow-lg" @click="$emit('create-project')">
       创建一个项目
      </FormButton>
      <br />
      <FormButton text size="xs" to="/onboarding?force=true">
        进入示例
      </FormButton>
    </div>
  </div>
</template>
<script setup lang="ts">
defineEmits(['create-project'])
</script>
