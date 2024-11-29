<template>
  <div class="title" :style="style">
    <span class="pl-3">
      {{ title }}
    </span>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  title: {
    type: String
  },
  fontSize: {
    type: String,
    default: '18px'
  },
  fontWeight: {
    type: Number,
    default: 600
  },
  showBorderBottom: {
    type: Boolean,
    default: true
  }
})

const style = computed(() => {
  const { fontSize, fontWeight, showBorderBottom } = props
  let style: any = {
    'font-size': fontSize,
    'font-weight': fontWeight
  }
  if (showBorderBottom) {
    style = {
      ...style,
      'border-bottom': '1px solid #EAECF0',
      'padding-bottom': '8px'
    }
  }
  return style
})
</script>

<style scoped lang="scss">
.title {
  position: relative;
  display: flex;
  align-items: center;
  &:before {
    content: '';
    position: absolute;
    width: 4px;
    height: 16px;
    background: #165dff;
    left: 0;
  }
}
</style>
