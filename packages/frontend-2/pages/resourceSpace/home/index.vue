<template>
  <div>
    <div class="page-mainProj">
      <MainProjectData />
    </div>
  </div>
</template>

<script setup lang="ts">
const navActive = useState('navActive')

const activeName = ref<string>('first')

onMounted(() => {
  navActive.value = 3
})
</script>

<style scoped>
@import url('./style.scss');
</style>
