<template>
  <div class="h-full w-full table">
    <ClientOnly>
      <slot></slot>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
:deep .vxe-scrollbar {
  --vxe-ui-table-border-color: #ebeef5;
  --vxe-ui-table-header-background-color: #f5f7fa;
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

  .vxe-table--scroll-x-wrapper {
    bottom: 2px !important;
    &::after {
      border-top: 1px solid transparent !important;
    }
  }
  .vxe-table--scroll-x-handle {
    display: none;
  }

  .vxe-table--scroll-y-wrapper {
    right: 1px !important;
    &::after {
      border-left: 1px solid transparent !important;
    }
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
