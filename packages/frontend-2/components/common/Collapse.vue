<template>
  <ClientOnly>
    <div class="collapse" @click="handleRotate">
      <span class="icon">
        <i
          :class="isCollapse ? 'rotate180' : 'rotate0'"
          class="iconfont icon-zhedie inline-block"
        ></i>
      </span>
      <span class="pl-1 text">{{ isCollapse ? '全部折叠' : '全部展开' }}</span>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
const isCollapse = ref<boolean>(false)

const emit = defineEmits(['collapse'])
const handleRotate = () => {
  isCollapse.value = !isCollapse.value
  emit('collapse', isCollapse.value)
}
</script>

<style scoped lang="scss">
.collapse {
  cursor: pointer;
  visibility: visible;
  color: #000;
  font-family: 'PingFang SC';
  font-style: normal;
  font-weight: 400;
  white-space: nowrap;
  .icon {
    font-size: 12px;
  }
  .text {
    font-size: 12px;
  }
  .rotate0 {
    animation: i-rotate0 0.5s both;
  }

  .rotate180 {
    animation: i-rotate180 0.5s both;
  }

  @keyframes i-rotate180 {
    100% {
      transform: rotate(180deg);
    }
  }

  @keyframes i-rotate0 {
    0% {
      transform: rotate(180deg);
    }
    100% {
      transform: rotate(0deg);
    }
  }
}
</style>
