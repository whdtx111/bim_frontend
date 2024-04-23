<template>
  <div :id="'tooltip-' + props.id">
    <strong>实体ID:</strong>
    {{ props.prop.id }}
    <br />
    <strong>图层名称:</strong>
    {{ props.prop.layerName }}
    <br />
    <strong>实体类型:</strong>
    {{ props.prop.typeName }}
    <br />
    <strong>实体颜色:</strong>
    <p :style="{ color: props.prop.color }">{{ props.prop.color }}</p>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  prop: Object
})
</script>
