<template>
  <ElContainer class="home-contanier">
    <ElHeader>
      <HeaderView></HeaderView>
    </ElHeader>

    <ElMain>
      <RouterView></RouterView>
    </ElMain>
  </ElContainer>
</template>

<script setup lang="ts">
import HeaderView from '#vjmap/views/HeaderView.vue'
</script>

<style scoped>
.home-contanier {
  height: 100vh;
  border: 1px solid #eee;
}

.el-header {
  line-height: 40px;
  align-items: center;
  display: flex;
  border-bottom: 1px solid var(--el-border-color-base);
}

.el-main {
  padding: 0;
  margin: 0;
}
</style>
