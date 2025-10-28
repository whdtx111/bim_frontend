<template>
  <div class="simple-three-test">
    <h3>简单 Three.js 测试</h3>

    <button @click="testBasicThree">测试基本 Three.js 功能</button>

    <div v-if="result">
      <h4>结果:</h4>
      <p>{{ result }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'

const result = ref('')

const testBasicThree = () => {
  try {
    // 测试最基本的 Three.js 功能
    const scene = new THREE.Scene()
    const geometry = new THREE.BufferGeometry()
    const material = new THREE.LineBasicMaterial({ color: 0x047efb })
    const line = new THREE.LineSegments(geometry, material)

    result.value = '✅ Three.js 基本功能测试成功！'
    console.log('Three.js 测试成功:', { scene, geometry, material, line })
  } catch (error) {
    result.value = `❌ Three.js 测试失败: ${error.message}`
    console.error('Three.js 测试失败:', error)
  }
}
</script>

<style scoped>
.simple-three-test {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 20px;
}

button {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 20px;
}

button:hover {
  background: #0056b3;
}
</style>
