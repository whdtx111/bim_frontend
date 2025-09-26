//专门为预览页面 不知道为什么要在这里潜逃一个 ClientOnly 才有用
<template>
  <ClientOnly><Vjmap :map-id="mapId" :width="width" v-bind="$attrs" /></ClientOnly>
</template>

<script>
export default {
  props: {
    mapId: {
      type: String, // 确保类型与父组件传递的类型匹配
      required: true
    },
    width: {
      type: Number,
      default: null // 提供一个默认值
    }
  }
}
</script>
