<template>
  <div>
    <monaco-editor :style="{ height: '400px' }" :value="json"></monaco-editor>
    <!-- <button @click="close()">close</button> -->
  </div>
</template>

<script setup lang="ts">
import MonacoEditor from '#vjmap/components/MonacoEditor.vue'
defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '700px',
      title: '查看数据'
    }
  },
  json: {
    type: String,
    required: false,
    default: ''
  }
})

//const emit = defineEmits(['confirm', 'cancel'])

//const close = () => {
//emit('confirm', 'ok')
//}
</script>

<style lang="scss"></style>
