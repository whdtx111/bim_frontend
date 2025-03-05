<template>
  <div class="title">
    {{ title }}
  </div>
</template>

<script lang="ts" setup>
defineProps({
  title: {
    type: String
  }
})
</script>

<style scoped lang="scss">
.title {
  font-weight: 700;
  font-size: 24px;
  line-height: 32px;
  color: rgba(0, 0, 0, 1);
  margin-bottom: 16px;
}
</style>
