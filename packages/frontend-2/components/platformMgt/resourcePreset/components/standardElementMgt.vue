<template>
  <div class="standarnd-element-mgt">
    <template v-if="vis">
      <Standard @createOrNew="createOrNew" />
    </template>
    <template v-else>
      <StandardElement :id="elementId" @back="vis = true" />
    </template>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import Standard from './standard/index.vue'
import StandardElement from './standard/modifyElement.vue'
const vis = ref(true)
const elementId = ref('')
const createOrNew = (id = '') => {
  vis.value = false
  elementId.value = id
}
</script>
<style scoped lang="scss">
.standarnd-element-mgt {
  height: 100%;
}
</style>
