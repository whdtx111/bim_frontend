<template>
  <ElDialog
    v-model="visible"
    title="剖面线条图"
    width="60%"
    :before-close="handleClose"
    class="section-line-dialog"
  >
    <div class="section-line-content">
      <!-- 控制面板 -->
      <div class="controls-panel">
        <div class="control-group">
          <label>线条颜色</label>
          <input v-model="lineColor" type="color" class="color-input" />
        </div>

        <div class="control-group">
          <label>线条宽度</label>
          <input
            v-model.number="lineWidth"
            type="number"
            min="1"
            max="10"
            class="select-input"
          />
        </div>

        <div class="control-group">
          <label>背景颜色</label>
          <input v-model="backgroundColor" type="color" class="color-input" />
        </div>

        <div class="control-group">
          <label>图片尺寸</label>
          <select v-model="imageSize" class="select-input">
            <option value="512x512">512x512</option>
            <option value="1024x768">1024x768</option>
            <option value="1920x1080">1920x1080</option>
          </select>
        </div>

        <button
          :disabled="isGenerating"
          class="regenerate-btn"
          @click="generateSectionLineImage"
        >
          {{ isGenerating ? '生成中...' : '重新生成' }}
        </button>

        <button v-if="imageDataURL" class="download-btn" @click="downloadImage">
          下载图片
        </button>
      </div>

      <!-- 图片预览 -->
      <div class="image-preview">
        <div v-if="imageDataURL" class="preview-container">
          <img :src="imageDataURL" alt="剖面线条图" class="preview-image" />
        </div>
        <div v-else class="no-image">
          <p>点击"重新生成"按钮生成剖面线条图</p>
        </div>
      </div>
    </div>
  </ElDialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElDialog, ElMessage } from 'element-plus'
import * as THREE from 'three'
import {
  Scene,
  WebGLRenderer,
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Color,
  BufferAttribute,
  Box3,
  Vector3
} from 'three'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'

// Props
const props = defineProps<{
  visible: boolean
}>()

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

// 响应式数据
const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const isGenerating = ref(false)
const lineColor = ref('#047efb')
const lineWidth = ref(3)
const backgroundColor = ref('#ffffff')
const imageSize = ref('1024x768')
const imageDataURL = ref('')

// 获取viewer实例
const {
  viewer: { instance }
} = useInjectedViewerState()

// 生成剖面线条数据
const generateSectionLines = (plane: any, meshData: any[]) => {
  const lineData = []
  const tempVector = new THREE.Vector3()
  const tempLine = new THREE.Line3()

  let totalTriangles = 0
  let intersectingTriangles = 0
  let testCount = 0

  for (const mesh of meshData) {
    if (!mesh.visible) continue

    const positions = mesh.positions
    const indices = mesh.indices

    // 处理三角形
    const triangleCount = indices
      ? Math.floor(indices.length / 3)
      : Math.floor(positions.length / 9)
    totalTriangles += triangleCount

    for (let i = 0; i < triangleCount; i++) {
      let i1, i2, i3

      if (indices) {
        i1 = indices[i * 3] * 3
        i2 = indices[i * 3 + 1] * 3
        i3 = indices[i * 3 + 2] * 3
      } else {
        i1 = i * 9
        i2 = i * 9 + 3
        i3 = i * 9 + 6
      }

      const a = new THREE.Vector3(positions[i1], positions[i1 + 1], positions[i1 + 2])
      const b = new THREE.Vector3(positions[i2], positions[i2 + 1], positions[i2 + 2])
      const c = new THREE.Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2])

      const intersections = []

      // 检查每条边与平面的交点
      tempLine.start.copy(a)
      tempLine.end.copy(b)
      if (plane.intersectLine(tempLine, tempVector)) {
        intersections.push(tempVector.clone())
      }

      tempLine.start.copy(b)
      tempLine.end.copy(c)
      if (plane.intersectLine(tempLine, tempVector)) {
        intersections.push(tempVector.clone())
      }

      tempLine.start.copy(c)
      tempLine.end.copy(a)
      if (plane.intersectLine(tempLine, tempVector)) {
        intersections.push(tempVector.clone())
      }

      // 如果有2个交点，添加线段
      if (intersections.length === 2) {
        lineData.push({
          start: intersections[0],
          end: intersections[1]
        })
        intersectingTriangles++
      }

      // 测试前10个三角形
      if (testCount < 10) {
        console.log(`测试三角形 ${testCount}:`, {
          vertices: [a, b, c],
          intersections: intersections.length,
          planeDistance: plane.distanceToPoint(a)
        })
        testCount++
      }
    }
  }

  console.log(
    `✅ 生成了 ${lineData.length} 条线段 (${intersectingTriangles}/${totalTriangles} 个三角形相交)`
  )
  return lineData
}

// 从线条数据生成图片
const generateImageFromLineData = (lineData: any[], options: any) => {
  try {
    // 创建场景
    const scene = new Scene()
    scene.background = new Color(options.backgroundColor)

    // 合并所有线条数据
    const allPositions = []
    for (const line of lineData) {
      // 添加起点
      allPositions.push(line.start.x, line.start.y, line.start.z)
      // 添加终点
      allPositions.push(line.end.x, line.end.y, line.end.z)
    }

    console.log('合并后的线条数据:', {
      totalPositions: allPositions.length,
      totalLines: allPositions.length / 6
    })

    if (allPositions.length === 0) {
      return null
    }

    // 创建线条几何体
    const geometry = new BufferGeometry()
    const positions = new Float32Array(allPositions)
    geometry.setAttribute('position', new BufferAttribute(positions, 3))

    // 创建线条材质
    const material = new LineBasicMaterial({
      color: new Color(options.color),
      linewidth: options.lineWidth
    })

    // 创建线条段
    const lineSegments = new LineSegments(geometry, material)
    scene.add(lineSegments)

    // 创建相机
    const camera = new THREE.PerspectiveCamera(
      75,
      options.width / options.height,
      0.1,
      1000
    )

    // 计算边界框并调整相机
    const box = new Box3()
    box.setFromObject(lineSegments)

    console.log('线条边界框:', {
      isEmpty: box.isEmpty(),
      min: box.min,
      max: box.max,
      size: box.getSize(new Vector3())
    })

    if (!box.isEmpty()) {
      const center = box.getCenter(new Vector3())
      const size = box.getSize(new Vector3())
      const maxDim = Math.max(size.x, size.y, size.z)

      console.log('边界框信息:', {
        center,
        size,
        maxDim
      })

      camera.position.set(center.x, center.y, center.z + maxDim * 2)
      camera.lookAt(center)
      camera.updateMatrixWorld()

      console.log('相机位置:', camera.position)
      console.log('相机目标:', center)
    } else {
      console.log('❌ 边界框为空，使用默认相机位置')
      camera.position.set(0, 0, 10)
      camera.lookAt(0, 0, 0)
    }

    // 创建渲染器
    const renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    })
    renderer.setSize(options.width, options.height)
    renderer.setClearColor(options.backgroundColor, 1)

    // 渲染场景
    renderer.render(scene, camera)

    // 获取图片数据
    const dataURL = renderer.domElement.toDataURL('image/png')

    // 清理资源
    renderer.dispose()
    scene.remove(lineSegments)

    return dataURL
  } catch (error) {
    console.error('❌ 从线条数据生成图片失败:', error)
    return null
  }
}

// 生成剖面线条图
const generateSectionLineImage = async () => {
  if (isGenerating.value) return

  isGenerating.value = true

  try {
    console.log('=== 开始生成剖面线条图 ===')

    // 直接从场景中获取sectionOutlinesGroup
    const renderer = instance.getRenderer()
    const scene = renderer.scene

    let sectionOutlinesGroup = null
    scene.traverse((object) => {
      if (object.name === 'SectionBoxOutlines') {
        sectionOutlinesGroup = object
      }
    })

    if (!sectionOutlinesGroup) {
      ElMessage.warning('没有找到剖切面，请先启用剖切功能并生成剖切面')
      return
    }

    console.log('✅ 找到SectionBoxOutlines组:', sectionOutlinesGroup)
    console.log('组内对象数量:', sectionOutlinesGroup.children.length)

    // 提取所有可见的线条数据
    const allLineData = []
    const allVertices = []

    for (const child of sectionOutlinesGroup.children) {
      if (child.visible && child.geometry) {
        console.log(`处理线条对象: ${child.name}`, {
          visible: child.visible,
          geometry: child.geometry,
          material: child.material,
          position: child.position,
          rotation: child.rotation,
          scale: child.scale
        })

        // 获取几何体数据
        const geometry = child.geometry
        console.log(`线条对象 ${child.name} 几何体信息:`, {
          type: geometry.type,
          attributes: Object.keys(geometry.attributes),
          hasInstanceStart: !!geometry.attributes.instanceStart,
          hasInstanceEnd: !!geometry.attributes.instanceEnd,
          hasPosition: !!geometry.attributes.position
        })

        // LineSegments2 使用 instanceStart 和 instanceEnd
        if (geometry.attributes.instanceStart && geometry.attributes.instanceEnd) {
          const startAttr = geometry.attributes.instanceStart
          const endAttr = geometry.attributes.instanceEnd
          const count = startAttr.count

          console.log(`LineSegments2 数据:`, {
            count,
            startAttrType: startAttr.constructor.name,
            endAttrType: endAttr.constructor.name,
            startArrayLength: startAttr.array.length,
            endArrayLength: endAttr.array.length,
            instanceCount: geometry.instanceCount
          })

          if (count > 0) {
            // 应用对象的变换矩阵
            const matrix = new THREE.Matrix4()
            matrix.compose(child.position, child.quaternion, child.scale)

            // 提取所有顶点并应用变换
            // 注意：instanceStart 和 instanceEnd 是交错存储的
            for (let i = 0; i < count; i++) {
              const startIndex = i * 3
              const endIndex = i * 3

              // 起点
              const startVertex = new THREE.Vector3(
                startAttr.array[startIndex],
                startAttr.array[startIndex + 1],
                startAttr.array[startIndex + 2]
              )
              startVertex.applyMatrix4(matrix)

              // 终点
              const endVertex = new THREE.Vector3(
                endAttr.array[endIndex],
                endAttr.array[endIndex + 1],
                endAttr.array[endIndex + 2]
              )
              endVertex.applyMatrix4(matrix)

              allVertices.push(startVertex, endVertex)

              // 调试：打印前几个顶点的坐标
              if (i < 3) {
                console.log(`线段 ${i}:`, {
                  start: { x: startVertex.x, y: startVertex.y, z: startVertex.z },
                  end: { x: endVertex.x, y: endVertex.y, z: endVertex.z }
                })
              }
            }
          }
        }
        // 普通的 LineSegments 使用 position
        else if (geometry.attributes.position) {
          const positions = geometry.attributes.position.array
          const count = geometry.attributes.position.count
          console.log(`普通LineSegments 数据:`, {
            positionCount: count,
            positionsLength: positions.length
          })

          if (count > 0) {
            // 应用对象的变换矩阵
            const matrix = new THREE.Matrix4()
            matrix.compose(child.position, child.quaternion, child.scale)

            // 提取所有顶点并应用变换
            for (let i = 0; i < count; i++) {
              const index = i * 3
              const vertex = new THREE.Vector3(
                positions[index],
                positions[index + 1],
                positions[index + 2]
              )
              vertex.applyMatrix4(matrix)
              allVertices.push(vertex)
            }
          }
        }
      }
    }

    console.log(`✅ 提取到 ${allVertices.length} 个顶点`)

    if (allVertices.length === 0) {
      ElMessage.warning('没有找到可见的剖面线条数据')
      return
    }

    // 将顶点重新组织成线段
    // 每两个顶点组成一条线段
    for (let i = 0; i < allVertices.length; i += 2) {
      if (i + 1 < allVertices.length) {
        allLineData.push({
          start: allVertices[i],
          end: allVertices[i + 1]
        })
      }
    }

    console.log(`✅ 重新组织成 ${allLineData.length} 条线段`)

    // 调试：检查边界框
    if (allLineData.length > 0) {
      const minX = Math.min(
        ...allLineData.map((line) => Math.min(line.start.x, line.end.x))
      )
      const maxX = Math.max(
        ...allLineData.map((line) => Math.max(line.start.x, line.end.x))
      )
      const minY = Math.min(
        ...allLineData.map((line) => Math.min(line.start.y, line.end.y))
      )
      const maxY = Math.max(
        ...allLineData.map((line) => Math.max(line.start.y, line.end.y))
      )
      const minZ = Math.min(
        ...allLineData.map((line) => Math.min(line.start.z, line.end.z))
      )
      const maxZ = Math.max(
        ...allLineData.map((line) => Math.max(line.start.z, line.end.z))
      )

      console.log('线条边界框:', {
        min: { x: minX, y: minY, z: minZ },
        max: { x: maxX, y: maxY, z: maxZ },
        size: { x: maxX - minX, y: maxY - minY, z: maxZ - minZ }
      })

      // 检查是否有有效的线条
      const validLines = allLineData.filter((line) => {
        const start = line.start
        const end = line.end
        return !(start.x === end.x && start.y === end.y && start.z === end.z)
      })

      console.log(`有效线条数量: ${validLines.length}/${allLineData.length}`)

      if (validLines.length === 0) {
        console.log('❌ 所有线条都是无效的（起点和终点相同）')
        ElMessage.warning('提取的线条数据无效')
        return
      }
    }

    // 使用提取的线条数据生成图片
    const result = generateImageFromLineData(allLineData, {
      color: parseInt(lineColor.value.replace('#', ''), 16),
      lineWidth: lineWidth.value,
      width: parseInt(imageSize.value.split('x')[0]),
      height: parseInt(imageSize.value.split('x')[1]),
      backgroundColor: backgroundColor.value
    })

    if (result) {
      imageDataURL.value = result
      ElMessage.success('剖面线条图生成成功！')
    } else {
      ElMessage.error('图片生成失败')
    }
  } catch (error) {
    console.error('❌ 生成剖面线条图失败:', error)
    ElMessage.error('生成剖面线条图失败: ' + error.message)
  } finally {
    isGenerating.value = false
  }
}

// 下载图片
const downloadImage = () => {
  if (!imageDataURL.value) return

  const link = document.createElement('a')
  link.href = imageDataURL.value
  link.download = `section-line-${Date.now()}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false)
}
</script>

<style scoped>
.section-line-dialog {
  .section-line-content {
    display: flex;
    gap: 20px;
    min-height: 400px;
  }

  .controls-panel {
    width: 200px;
    padding: 15px;
    background: #f5f5f5;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .control-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .control-group label {
    font-size: 12px;
    color: #666;
    font-weight: 500;
  }

  .color-input,
  .select-input {
    height: 32px;
    padding: 0 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 12px;
  }

  .regenerate-btn,
  .download-btn {
    height: 35px;
    border: none;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .regenerate-btn {
    background: #007bff;
    color: white;
  }

  .regenerate-btn:hover:not(:disabled) {
    background: #0056b3;
  }

  .regenerate-btn:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  .download-btn {
    background: #28a745;
    color: white;
  }

  .download-btn:hover {
    background: #1e7e34;
  }

  .image-preview {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f9f9f9;
    border-radius: 8px;
    border: 2px dashed #ddd;
  }

  .preview-container {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .preview-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .no-image {
    text-align: center;
    color: #999;
  }

  .no-image p {
    margin: 0;
    font-size: 14px;
  }
}
</style>
