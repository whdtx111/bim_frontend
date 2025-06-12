<template>
  <div class="vxe-scrollbar h-full w-full">
    <ClientOnly>
      <slot></slot>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
:deep .vxe-scrollbar {
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }

  ::-webkit-scrollbar-thumb {
    border-radius: 4px;
    background-color: rgba(144, 147, 153, 0.3);
    transition: var(--el-transition-duration) background-color;
  }

  ::-webkit-scrollbar-thumb:hover,
  ::-webkit-scrollbar-thumb:active {
    background-color: rgba(144, 147, 153, 0.5);
  }

  .vxe-table--scroll-x-handle {
    display: none;
  }

  .vxe-table--scroll-y-handle {
    display: none;
  }

  &:hover {
    .vxe-table--scroll-x-handle {
      display: initial;
      transition: all 0.3s;
    }

    .vxe-table--scroll-y-handle {
      display: initial;
      transition: all 0.3s;
    }
  }
}
</style>
