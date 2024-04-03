<template>
  <div :id="'tooltip-' + props.id">
    <strong>实体ID:</strong>
    {{ props.id }}
    <br />
    <strong>图层名称:</strong>
    {{ props.layerName }}
    <br />
    <strong>实体类型:</strong>
    {{ props.typeName }}
    <br />
    <strong>实体颜色:</strong>
    <Font :style="{ color: props.color }">{{ props.color }}</Font>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  prop: Object
})
</script>

<style scoped></style>
