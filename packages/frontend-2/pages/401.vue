<template>
  <ClientOnly>
    <div class="page">
      <div class="page-content">
        <h1>401 - 无权限访问</h1>
        <p>您没有权限访问此页面。</p>
        <NuxtLink to="/">
          <ElButton type="primary" size="default">返回首页</ElButton>
        </NuxtLink>
      </div>
    </div>
  </ClientOnly>
</template>

<script lang="ts" setup>
definePageMeta({
  layout: 'default'
})

onMounted(() => {})
</script>

<style scoped lang="scss">
.page {
  margin-top: 56px;
  height: calc(100% - 56px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  &-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
}
</style>
