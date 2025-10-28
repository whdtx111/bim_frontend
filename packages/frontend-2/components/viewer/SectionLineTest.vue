<template>
  <div class="section-line-test">
    <h2>剖面线条生成器测试</h2>

    <div class="test-controls">
      <button @click="testGeneration" :disabled="isGenerating">
        {{ isGenerating ? '生成中...' : '测试生成剖面图' }}
      </button>

      <div v-if="result" class="result">
        <h3>生成结果:</h3>
        <img :src="result" alt="剖面线条图" class="result-image" />
        <button @click="downloadResult">下载图片</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  Plane,
  Vector3,
  PerspectiveCamera,
  BoxGeometry,
  Mesh,
  MeshBasicMaterial
} from 'three'

// 简化的剖面线条生成工具
class TestSectionLineTool {
  static generateSectionLineImage(
    plane: any,
    meshData: any[],
    camera: any,
    options: any = {}
  ) {
    const {
      color = 0x047efb,
      lineWidth = 2,
      width = 800,
      height = 600,
      backgroundColor = '#ffffff'
    } = options

    // 创建场景
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(backgroundColor)

    // 创建线条
    const lineSegments = this.generateSectionLines(plane, meshData, {
      color,
      lineWidth
    })
    scene.add(lineSegments)

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    })
    renderer.setSize(width, height)
    renderer.setClearColor(backgroundColor, 1)

    // 渲染场景
    renderer.render(scene, camera)

    // 获取图片数据
    const dataURL = renderer.domElement.toDataURL('image/png')

    // 清理资源
    renderer.dispose()
    scene.remove(lineSegments)

    return dataURL
  }

  static generateSectionLines(plane: any, meshData: any[], options: any) {
    const geometry = new THREE.BufferGeometry()
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(options.color),
      linewidth: options.lineWidth
    })

    const lineSegments = new THREE.LineSegments(geometry, material)
    lineSegments.name = 'section-outline'
    lineSegments.frustumCulled = false
    lineSegments.renderOrder = 1

    // 计算剖面线条
    this.updatePlaneOutline(meshData, plane, lineSegments)

    return lineSegments
  }

  static updatePlaneOutline(meshData: any[], plane: any, lineSegments: any) {
    const tempVector = new THREE.Vector3()
    const tempLine = new THREE.Line3()
    const scratchBuffer: number[] = []
    const outlineOffset = 0.0001

    for (const currentMesh of meshData) {
      if (currentMesh.visible === false) continue

      const positions = currentMesh.positions
      const indices = currentMesh.indices

      for (let i = 0; i < indices.length; i += 3) {
        const i1 = indices[i] * 3
        const i2 = indices[i + 1] * 3
        const i3 = indices[i + 2] * 3

        const a = new THREE.Vector3(positions[i1], positions[i1 + 1], positions[i1 + 2])
        const b = new THREE.Vector3(positions[i2], positions[i2 + 1], positions[i2 + 2])
        const c = new THREE.Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2])

        const intersections: any[] = []

        // 检查每条边与平面的交点
        tempLine.start.copy(a)
        tempLine.end.copy(b)
        if (plane.intersectLine(tempLine, tempVector)) {
          tempVector.add(plane.normal.clone().multiplyScalar(-outlineOffset))
          intersections.push(tempVector.clone())
        }

        tempLine.start.copy(b)
        tempLine.end.copy(c)
        if (plane.intersectLine(tempLine, tempVector)) {
          tempVector.add(plane.normal.clone().multiplyScalar(-outlineOffset))
          intersections.push(tempVector.clone())
        }

        tempLine.start.copy(c)
        tempLine.end.copy(a)
        if (plane.intersectLine(tempLine, tempVector)) {
          tempVector.add(plane.normal.clone().multiplyScalar(-outlineOffset))
          intersections.push(tempVector.clone())
        }

        // 处理交点
        if (intersections.length === 3) {
          const uniqueIntersections = this.removeDuplicatePoints(intersections)
          if (uniqueIntersections.length === 2) {
            this.addLineSegment(
              scratchBuffer,
              uniqueIntersections[0],
              uniqueIntersections[1]
            )
          }
        } else if (intersections.length === 2) {
          this.addLineSegment(scratchBuffer, intersections[0], intersections[1])
        }
      }
    }

    // 创建几何体
    const geometry = lineSegments.geometry
    const positions = new Float32Array(scratchBuffer)

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()

    lineSegments.visible = scratchBuffer.length > 0
  }

  static addLineSegment(buffer: number[], start: any, end: any) {
    buffer.push(start.x, start.y, start.z, end.x, end.y, end.z)
  }

  static removeDuplicatePoints(points: any[]): any[] {
    const uniquePoints: any[] = []
    const tolerance = 0.0001

    for (const point of points) {
      let isDuplicate = false
      for (const uniquePoint of uniquePoints) {
        if (point.distanceTo(uniquePoint) < tolerance) {
          isDuplicate = true
          break
        }
      }
      if (!isDuplicate) {
        uniquePoints.push(point)
      }
    }

    return uniquePoints
  }
}

const isGenerating = ref(false)
const result = ref('')

const testGeneration = async () => {
  isGenerating.value = true

  try {
    // 创建测试几何体
    const boxGeometry = new BoxGeometry(2, 2, 2)
    const boxMesh = new Mesh(boxGeometry, new MeshBasicMaterial())

    const meshData = [
      {
        positions: Array.from(boxGeometry.attributes.position.array),
        indices: boxGeometry.index ? Array.from(boxGeometry.index.array) : [],
        visible: true
      }
    ]

    // 创建剖面平面（Z=0的平面）
    const plane = new Plane(new Vector3(0, 0, 1), 0)

    // 创建相机
    const camera = new PerspectiveCamera(75, 1, 0.1, 1000)
    camera.position.set(5, 5, 5)
    camera.lookAt(0, 0, 0)

    // 生成剖面线条图
    const imageDataURL = TestSectionLineTool.generateSectionLineImage(
      plane,
      meshData,
      camera,
      {
        width: 800,
        height: 600,
        backgroundColor: '#ffffff',
        color: 0x047efb,
        lineWidth: 3
      }
    )

    result.value = imageDataURL
  } catch (error) {
    console.error('生成失败:', error)
    alert('生成失败: ' + error.message)
  } finally {
    isGenerating.value = false
  }
}

const downloadResult = () => {
  if (!result.value) return

  const link = document.createElement('a')
  link.download = `section-line-test-${Date.now()}.png`
  link.href = result.value
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<style scoped>
.section-line-test {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.test-controls {
  margin-top: 20px;
}

.test-controls button {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 10px;
}

.test-controls button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.result {
  margin-top: 20px;
  text-align: center;
}

.result-image {
  max-width: 100%;
  height: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin: 10px 0;
}
</style>
