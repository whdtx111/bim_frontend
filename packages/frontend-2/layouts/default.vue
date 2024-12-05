<template>
  <div class="min-h-full h-full">
    <HeaderNavBar />
    <main class="h-full">
      <slot />
    </main>
  </div>
</template>
<script setup>
import '~/assets/css/common.scss'
/*// 调用方法
import { setRem } from '~/lib/common/helpers/utils'

setRem()

// 监听窗口在变化时重新设置跟文件大小
window.onresize = function () {
  setRem()
}*/
</script>
