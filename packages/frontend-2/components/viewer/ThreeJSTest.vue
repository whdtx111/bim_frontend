<template>
  <div class="threejs-test">
    <h3>Three.js 导入测试</h3>

    <div class="test-section">
      <button @click="testThreeJS" :disabled="isTesting">
        {{ isTesting ? '测试中...' : '测试 Three.js 导入' }}
      </button>
    </div>

    <div class="test-section">
      <h4>测试结果:</h4>
      <pre>{{ testResult }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'

const isTesting = ref(false)
const testResult = ref('')

const testThreeJS = async () => {
  isTesting.value = true
  testResult.value = ''

  try {
    // 测试 Three.js 基本功能
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer()

    // 创建简单的几何体
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    const cube = new THREE.Mesh(geometry, material)
    scene.add(cube)

    // 创建线条
    const lineGeometry = new THREE.BufferGeometry()
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x0000ff })
    const line = new THREE.LineSegments(lineGeometry, lineMaterial)
    scene.add(line)

    // 测试平面
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

    testResult.value = `✅ Three.js 导入测试成功！

测试项目:
- Scene: ${scene.type}
- Camera: ${camera.type}
- Renderer: ${renderer.domElement.tagName}
- Geometry: ${geometry.type}
- Material: ${material.type}
- Mesh: ${cube.type}
- Line: ${line.type}
- Plane: ${plane.constructor.name}

所有 Three.js 对象都可以正常创建和使用。`
  } catch (error) {
    testResult.value = `❌ Three.js 导入测试失败！

错误信息: ${error.message}
错误堆栈: ${error.stack}`
  } finally {
    isTesting.value = false
  }
}
</script>

<style scoped>
.threejs-test {
  padding: 20px;
  border: 2px solid #007bff;
  border-radius: 8px;
  margin: 20px;
  background: #f8f9fa;
}

.test-section {
  margin: 15px 0;
  padding: 10px;
  background: white;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.test-section h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.test-section button {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.test-section button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

pre {
  background: #f8f9fa;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  overflow-x: auto;
  white-space: pre-wrap;
}
</style>
