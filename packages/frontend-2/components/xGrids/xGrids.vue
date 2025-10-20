<!--
 * @description : 
 * @author : Chi11ax
 * @date : 2025-05-19 16:19:07
 * @lastTime : 2025-10-15 14:09:54
 * @LastAuthor : Do not edit
 * @文件路径 : /packages/frontend-2/components/xGrids/xGrids.vue
-->
<!--
 * @description : 
 * @author : Chi11ax
 * @date : 2025-05-14 14:23:13
 * @lastTime : 2025-05-19 10:44:57
 * @LastAuthor : Do not edit
 * @文件路径 : /src/xGrid.vue
-->
<template>
  <div class="xgrids-container">
    <div ref="container" class="three-container"></div>
    <div
      class="vsleem-ai"
      tabindex="0"
      role="button"
      @click="aiDetectionAndMark"
      @keydown.enter="aiDetectionAndMark"
    >
      AI识别标记
    </div>

    <!-- AI检测结果弹窗 -->
    <div v-if="showAIModal" class="ai-modal-overlay">
      <div class="ai-modal">
        <!-- 头部 -->
        <div class="modal-header">
          <h5>构件识别</h5>
          <button class="close-btn" @click="closeAIModal">×</button>
        </div>

        <!-- 内容区域 -->
        <div class="modal-content">
          <!-- 加载状态 -->
          <div v-if="aiLoading" class="loading-area">
            <div class="spinner"></div>
            <!-- <p>loading后展示图片,图片比例16:9</p> -->
          </div>

          <!-- 错误状态 -->
          <div v-else-if="aiError" class="error-area">
            <p>{{ aiError }}</p>
          </div>

          <!-- 成功结果 -->
          <div v-else-if="markedImageData" class="image-area">
            <img :src="markedImageData" alt="识别结果图片" class="result-image" />
          </div>
        </div>

        <!-- 底部结果 -->
        <div v-if="aiResults && !aiLoading && !aiError" class="modal-footer">
          <div class="recognition-results">
            <div class="statistics-info">{{ getStatisticsDisplay() }}</div>
            <div
              v-if="aiResults?.data?.result?.objects_list?.length > 0"
              class="objects-list"
            >
              识别对象：{{ getObjectNames() }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, provide } from 'vue'
import * as THREE from '../../lib/three/build/three.module' // 导入THREEJS库
import { FirstPersonControls } from '../../lib/three/FirstPersonControls.js'
import { LCCRender } from '../../sdk/lcc-0.5.0.js' //导入LCCRender库
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
import anchorPoints from './anchorPoints.json'
import holePoint from './../viewer/hole-point/hole_test_point.json'

import { FetchService } from '~~/lib/server/fetch/service'

const { instance: viewer } = useInjectedViewer()
const xgridsUrl = 'http://10.5.57.53:30203/xiasan-files/upload/20240923/'
const container = ref()
const scene = new THREE.Scene()
const renderer = new THREE.WebGLRenderer()

// AI检测相关状态
const showAIModal = ref(false)
const aiLoading = ref(false)
const aiResults = ref<any>(null)
const aiError = ref('')
const currentImageData = ref<string>('')
const showMarkedImage = ref(false)
const markedImageData = ref<string>('')
import { useAppStore } from '~/lib/core/helpers/pinia'
import { Vector3 } from 'three'
const appStore = useAppStore()
const fetchService = new FetchService()

const loadLCPFile: any = async (url: string) => {
  try {
    // 1. 获取LCP文件内容
    const response = await fetch(url)

    // 检查响应状态
    if (!response.ok) {
      throw new Error(`文件加载失败: ${response.status} ${response.statusText}`)
    }

    // 2. 读取文件内容为文本
    const textContent = await response.text()

    // 3. 解析为JSON对象
    return JSON.parse(textContent)
  } catch (error) {
    console.error('LCP文件解析失败:', error)
    throw error
  }
}

// 读取lcp参数
let lcpData: any
onMounted(() => {
  // 添加多层保护
  if (container.value) {
    // 确保渲染器已创建
    if (renderer?.domElement) {
      loadLCPFile(xgridsUrl + 'attrs.lcp')
        .then((data) => {
          lcpData = data
          console.log('LCP文件内容:', data)
          // 在这里可以使用解析后的数据
          init()

          appStore.anchorIndex = 0
        })
        .catch((error) => {
          console.error('加载LCP文件时出错:', error)
        })
    }
  }
})

onBeforeUnmount(() => {
  // 清理工作
  if (container.value) {
    container.value.removeChild(renderer.domElement)
  }
  // 取消动画循环
  renderer.setAnimationLoop(null)
  // 销毁渲染器
  renderer.dispose()

  appStore.anchorIndex = -1
})
let firstPersonControl: FirstPersonControls
let clock: THREE.Clock
let camera: THREE.PerspectiveCamera
let resizeObserver: ResizeObserver

const init = () => {
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setClearColor(0xffffff)
  container.value.appendChild(renderer.domElement)
  // 创建相机
  camera = new THREE.PerspectiveCamera(
    45,
    container.value.clientWidth / container.value.clientHeight,
    1,
    1000
  )
  camera.up.set(0, 0, 1)
  clock = new THREE.Clock()
  // camera.position.z = 2
  // camera.position.y = 2

  firstPersonControl = new FirstPersonControls(camera, renderer.domElement)
  firstPersonControl.enabled = true // true
  firstPersonControl.movementSpeed = 10
  firstPersonControl.lookVertical = true // 允许垂直视角变化
  // 3. 立即更新一次控制器
  firstPersonControl.update(clock.getDelta())

  const spawnPoint = lcpData.spawnPoint
  camera.position.set(
    spawnPoint.position[0],
    spawnPoint.position[1],
    spawnPoint.position[2]
  )
  // 解析四元数 [x, y, z, w]
  const quat = new THREE.Quaternion(
    spawnPoint.rotation[0],
    spawnPoint.rotation[1],
    spawnPoint.rotation[2],
    spawnPoint.rotation[3]
  )

  // 创建初始朝向向量（负Z轴）
  const direction = new THREE.Vector3(0, 0, -1)

  // 应用四元数旋转
  direction.applyQuaternion(quat)

  // 计算target：position + 旋转后的方向
  const target = camera.position.clone().sub(direction)

  // const target = camera.position.clone().add(new THREE.Vector3(0.9740644373291487, -0, -0.1))
  firstPersonControl.lookAt(target)

  //全方位联动
  firstPersonControl.addEventListener('change', () => {
    // 执行需要的操作，如重新渲染
    const spCamera = viewer?.speckleRenderer?.speckleCamera.renderingCamera

    const origon = transform(camera.position.clone(new THREE.Vector3()))

    // 获取相机自身坐标系的方向向量
    // 1. 创建方向向量
    const cameraForward = new THREE.Vector3()
    const cameraRight = new THREE.Vector3()
    const cameraUp = new THREE.Vector3()

    // 2. 直接从相机矩阵中提取方向
    camera.updateMatrixWorld()
    camera.matrixWorld.extractBasis(cameraRight, cameraUp, cameraForward)

    // 对于第一人称相机，前向实际上是负Z轴方向
    cameraForward.negate()

    spCamera.updateMatrixWorld() // 更新矩阵

    const _origin = new THREE.Vector3(origon.x, origon.y, origon.z + 1)

    const target = _origin.clone().add(cameraForward)

    const offsetTarget = safeRotateAroundAxis(target, _origin, 'z', -100)

    viewer?.speckleRenderer?.speckleCamera.controls.fromPositionAndTarget(
      _origin,
      offsetTarget
    )
  })

  //矿洞demo
  // firstPersonControl.addEventListener('change', () => {

  //     // console.log('相机位置:', camera.position);

  //     // 执行需要的操作，如重新渲染
  //     const spCamera = viewer?.speckleRenderer?.speckleCamera.renderingCamera

  //     const res = findNearestVector3(anchorPoints.data, camera.position) as number;
  //     const pointData = holePoint.data[res]
  //     const origon = new THREE.Vector3(
  //         pointData.position.x,
  //         pointData.position.y,
  //         pointData.position.z
  //     )

  //     // 获取相机自身坐标系的方向向量
  //     // 1. 创建方向向量
  //     const cameraForward = new THREE.Vector3()
  //     const cameraRight = new THREE.Vector3()
  //     const cameraUp = new THREE.Vector3()

  //     // 2. 直接从相机矩阵中提取方向
  //     camera.updateMatrixWorld()
  //     camera.matrixWorld.extractBasis(cameraRight, cameraUp, cameraForward)

  //     // 对于第一人称相机，前向实际上是负Z轴方向
  //     cameraForward.negate()

  //     spCamera.updateMatrixWorld() // 更新矩阵

  //     const _origin = new THREE.Vector3(origon.x, origon.y, origon.z)

  //     const target = _origin.clone().add(cameraForward)

  //     const offsetTarget = safeRotateAroundAxis(target, _origin, 'z', 90)

  //     viewer?.speckleRenderer?.speckleCamera.controls.fromPositionAndTarget(
  //         _origin,
  //         offsetTarget
  //     )
  // })
  /**
   * 查找距离目标点最近的Vector3点
   * @param points THREE.Vector3数组
   * @param target 目标点
   * @returns 数组中距离最近的Vector3点，空数组时返回null
   */
  const findNearestVector3 = (points: any[], target: THREE.Vector3): number => {
    if (points.length === 0) return null

    let nearestIndex = 0
    let minDistSq = new THREE.Vector3(
      points[0].position.x,
      points[0].position.y,
      points[0].position.z
    ).distanceToSquared(target)

    // 从第二个点开始遍历
    for (let i = 1; i < points.length; i++) {
      const distSq = new THREE.Vector3(
        points[i].position.x,
        points[i].position.y,
        points[i].position.z
      ).distanceToSquared(target)

      if (distSq < minDistSq) {
        minDistSq = distSq
        nearestIndex = i
      }
    }

    return nearestIndex
  }

  // 加载lcc object, 注意，lcc obj无需再次添加到场景中，sdk已添加
  const lccObject = LCCRender.load(
    {
      camera,
      scene,
      dataPath: xgridsUrl,
      renderLib: THREE,
      canvas: renderer.domElement,
      renderer // 设置renderer参数
    },
    function (mesh) {
      // 模型加载完毕，可以在此进行 lcc mesh 的操作
      console.log('模型加载完成 ', mesh)
    },
    function (percent) {
      console.log('模型已加载：' + percent * 100 + '%')
    },
    function () {
      console.log('模型加载失败')
    }
  )

  animate()

  // 初始化自适应监听
  resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(container.value)

  window.lccObject = lccObject
}

const handleResize = () => {
  camera.aspect = container.value.clientWidth / container.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
}

const render = () => {
  if (firstPersonControl?.enabled) {
    firstPersonControl.update(clock.getDelta())
  }
  // 更新场景
  LCCRender.update() // 更新LCCRender
  renderer.render(scene, camera)
}

const animate = () => {
  // requestAnimationFrame(() => {
  //     render();
  // });
  renderer.setAnimationLoop(() => {
    render()
  })
}

const coordinateTransformer = (a1, a2, b1, b2) => {
  // 计算向量差
  const vecB = b2.clone().sub(b1)
  const vecA = a2.clone().sub(a1)

  // 计算缩放比例
  const scale = vecA.length() / vecB.length()

  // 计算旋转角度（带方向）
  const angle = vecA.angleTo(vecB)
  const cross = new THREE.Vector3().crossVectors(vecB, vecA).z
  const rotation = Math.sign(cross) * angle

  // 计算平移偏移量
  const rotatedB1 = b1.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), rotation)
  const scaledB1 = rotatedB1.multiplyScalar(scale)
  const offset = a1.clone().sub(scaledB1)

  return {
    rotation,
    scale,
    offset
  }
}

// 中交城的坐标
const coordinateData = coordinateTransformer(
  new THREE.Vector3(30.05218529482061, -30.336623382092, 1.532098539985034), // a1
  new THREE.Vector3(11.158095295852409, -29.69310170708163, 3.6918584476613923), // a2
  new THREE.Vector3(0, 0, 1.6), // b1
  new THREE.Vector3(7.018565408524016, -18.96467112292629, 1.4327493805780875) // b2
)

// let coordinateData = coordinateTransformer(
//     new THREE.Vector3(-0.07588626527592526, -4.59145426893522, -0.09087167194221202), // a1
//     new THREE.Vector3(-0.6679991891559952, -1.5875104942063951, -0.08037484134052675), // a2
//     new THREE.Vector3(-9.868929, -165.93501354267244, -20.394), // b1
//     new THREE.Vector3(0.9108504891379404, -166.75417853994952, -21) // b2
// )

console.log(coordinateData)

const transform = (positionB) => {
  // 1. 应用旋转
  const rotated = positionB
    .clone()
    .applyAxisAngle(new THREE.Vector3(0, 0, 1), coordinateData.rotation)

  // 2. 应用缩放
  const scaled = rotated.multiplyScalar(coordinateData.scale)

  // 3. 应用平移
  const transformed = scaled.add(coordinateData.offset)

  // 保持Z轴不变
  transformed.z = positionB.z

  return transformed
}

/**
 * 三维点绕指定轴和中心旋转（不修改原始参数）
 * @param {THREE.Vector3} point - 原始点坐标
 * @param {THREE.Vector3} center - 旋转中心点（不会修改）
 * @param {string|THREE.Vector3} [axis='y'] - 旋转轴 ('x'/'y'/'z') 或自定义向量
 * @param {number} degrees - 旋转角度（角度制）
 * @returns {THREE.Vector3} 旋转后的新坐标
 */
const safeRotateAroundAxis = (
  point: THREE.Vector3,
  center: THREE.Vector3,
  axis: string | THREE.Vector3 = 'y',
  degrees: number
) => {
  // 参数顺序容错处理（当axis被省略时）
  if (typeof axis === 'number') {
    degrees = axis
    axis = 'y'
  }

  // 克隆所有输入参数避免污染原始数据
  const clonedPoint = point.clone()
  const clonedCenter = center.clone()

  // 计算相对坐标
  const relative = clonedPoint.sub(clonedCenter)

  // 解析旋转轴
  let rotationAxis: THREE.Vector3
  if (typeof axis === 'string') {
    switch (axis.toLowerCase()) {
      case 'x':
        rotationAxis = new THREE.Vector3(1, 0, 0)
        break
      case 'y':
        rotationAxis = new THREE.Vector3(0, 1, 0)
        break
      case 'z':
        rotationAxis = new THREE.Vector3(0, 0, 1)
        break
      default:
        throw new Error('Invalid axis string. Use x/y/z.')
    }
  } else {
    rotationAxis = axis.clone().normalize()
  }

  // 角度转弧度
  const radians = THREE.MathUtils.degToRad(degrees)

  // 创建旋转矩阵并应用
  const matrix = new THREE.Matrix4().makeRotationAxis(rotationAxis, radians)
  relative.applyMatrix4(matrix)

  // 恢复绝对坐标（返回全新对象）
  return relative.add(clonedCenter)
}

// AI识别和标记合并功能
const aiDetectionAndMark = async () => {
  try {
    aiLoading.value = true
    aiError.value = ''
    showAIModal.value = true
    showMarkedImage.value = true

    // 截图
    renderer.setSize(container.value.clientWidth, container.value.clientHeight, false)
    renderer.render(scene, camera)
    const canvas = renderer.domElement
    const dataUrl = canvas.toDataURL('image/png')
    currentImageData.value = dataUrl

    // 获取Token
    if (!AI_CONFIG.token) {
      await getAIToken()
    }

    // 将base64转换为File对象
    const byteString = atob(dataUrl.split(',')[1])
    const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0]
    const arrayBuffer = new ArrayBuffer(byteString.length)
    const uint8Array = new Uint8Array(arrayBuffer)

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i)
    }

    const blob = new Blob([arrayBuffer], { type: mimeString })
    const fileName = 'xgrids-ai.png'
    const file = new File([blob], fileName, { type: mimeString })

    // 创建FormData
    const formData = new FormData()
    formData.append('file', file, fileName)

    // 发送分割请求（分割接口包含了检测功能）
    const response = await fetch(
      `${AI_CONFIG.baseUrl}/api/v1/objects/segmentByPoints`,
      {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: {
          Authorization: `Bearer ${AI_CONFIG.token}`,
          Accept: 'application/json'
        },
        body: formData
      }
    )

    if (!response.ok) {
      throw new Error(`AI处理失败: ${response.status}`)
    }

    const result = await response.json()
    console.log('AI处理结果:', result)

    // 处理结果
    if (result.status === 'success' && result.data) {
      const segmentData = result.data.result || result.data

      // 显示分割后的图片 - 尝试多种可能的字段名
      const imageData =
        segmentData?.seg_base64 ||
        segmentData?.segmented_image_base64 ||
        segmentData?.marked_image_base64 ||
        segmentData?.image_base64

      if (imageData) {
        markedImageData.value = imageData
      }

      // 保存检测结果
      aiResults.value = {
        status: 'success',
        data: {
          result: {
            objects_summary: 'AI识别分割完成！',
            objects_list: segmentData?.marked_objects || segmentData?.objects || []
          }
        }
      }

      // 获取详细统计信息
      await getStatisticsInfo(file)
    } else {
      throw new Error('AI处理结果格式错误')
    }
  } catch (error) {
    console.error('AI处理失败:', error)
    aiError.value = `处理失败: ${(error as Error).message}`
  } finally {
    aiLoading.value = false
  }
}
const base64ToFile = (base64: any) => {
  const byteCharacters = atob(base64.split(',')[1])
  const byteArrays = []
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays.push(byteCharacters.charCodeAt(i))
  }
  const blob = new Blob([new Uint8Array(byteArrays)], { type: 'image/jpeg' })
  const file = new File([blob], '三维场景快照', { type: blob.type })
  console.log(file)
  return file
}
const downloadQRImg = (canvas: any) => {
  /** 新Image对象，可以理解为DOM */
  const image = new Image()
  /** 解决跨域 Canvas 污染问题 */
  image.setAttribute('crossOrigin', 'anonymous')
  /** canvas.toDataURL 返回的是一串Base64编码的URL,指定格式 PNG */
  const imgUrl = canvas.toDataURL('image/png')
  // const imgUrl = renderer.domElement.toDataURL('image/png')
  image.src = imgUrl
  return imgUrl
}

// AI检测服务配置
const AI_CONFIG = {
  baseUrl: 'http://10.5.68.11:8094',
  apiKey: 'sk-ai-object-mark-2024-7f9d8e5c4b3a2f1e',
  token: null
}

// 获取JWT Token
const getAIToken = async () => {
  try {
    console.log('正在获取AI Token...', AI_CONFIG.baseUrl)
    const response = await fetch(`${AI_CONFIG.baseUrl}/api/v1/auth/token`, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        api_key: AI_CONFIG.apiKey
      })
    })

    console.log('Token响应状态:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Token请求失败详情:', errorText)
      throw new Error(`获取Token失败: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    console.log('Token获取成功:', data)
    AI_CONFIG.token = data.access_token
    return data.access_token
  } catch (error) {
    console.error('Token获取异常:', error)
    throw new Error(`认证失败: ${(error as Error).message}`)
  }
}

// 发送截图到AI检测服务
const sendToAIDetection = async (dataURL: string) => {
  try {
    aiLoading.value = true
    aiError.value = ''
    showAIModal.value = true

    // 获取Token
    if (!AI_CONFIG.token) {
      await getAIToken()
    }

    // 将base64转换为File对象
    const byteString = atob(dataURL.split(',')[1])
    const mimeString = dataURL.split(',')[0].split(':')[1].split(';')[0]
    const arrayBuffer = new ArrayBuffer(byteString.length)
    const uint8Array = new Uint8Array(arrayBuffer)

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i)
    }

    const blob = new Blob([arrayBuffer], { type: mimeString })
    const fileName = 'xgrids-screenshot.png'
    const file = new File([blob], fileName, { type: mimeString })

    // 创建FormData
    const formData = new FormData()
    formData.append('file', file, fileName)

    // 发送检测请求
    const response = await fetch(`${AI_CONFIG.baseUrl}/api/v1/objects/statistics`, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        Authorization: `Bearer ${AI_CONFIG.token}`,
        Accept: 'application/json'
      },
      body: formData
    })

    if (!response.ok) {
      throw new Error(`检测失败: ${response.status}`)
    }

    const result = await response.json()
    aiResults.value = result
    console.log('AI检测结果:', result)
  } catch (error) {
    console.error('AI检测失败:', error)
    aiError.value = `检测失败: ${(error as Error).message}`
  } finally {
    aiLoading.value = false
  }
}

// 标记图片功能
const markImage = async () => {
  if (!currentImageData.value) {
    aiError.value = '请先截图后再进行标记'
    showAIModal.value = true
    return
  }

  try {
    aiLoading.value = true
    aiError.value = ''
    showAIModal.value = true
    showMarkedImage.value = true

    // 获取Token
    if (!AI_CONFIG.token) {
      await getAIToken()
    }

    // 将base64转换为File对象
    const byteString = atob(currentImageData.value.split(',')[1])
    const mimeString = currentImageData.value.split(',')[0].split(':')[1].split(';')[0]
    const arrayBuffer = new ArrayBuffer(byteString.length)
    const uint8Array = new Uint8Array(arrayBuffer)

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i)
    }

    const blob = new Blob([arrayBuffer], { type: mimeString })
    const fileName = 'xgrids-mark.png'
    const file = new File([blob], fileName, { type: mimeString })

    // 创建FormData
    const formData = new FormData()
    formData.append('file', file, fileName)

    // 发送分割请求
    const response = await fetch(
      `${AI_CONFIG.baseUrl}/api/v1/objects/segmentByPoints`,
      {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: {
          Authorization: `Bearer ${AI_CONFIG.token}`,
          Accept: 'application/json'
        },
        body: formData
      }
    )

    if (!response.ok) {
      throw new Error(`分割失败: ${response.status}`)
    }

    const result = await response.json()
    console.log('AI标记结果:', result)

    // 处理分割结果
    if (result.status === 'success' && result.data) {
      const segmentData = result.data.result || result.data

      // 显示分割后的图片 - 尝试多种可能的字段名
      const imageData =
        segmentData?.seg_base64 ||
        segmentData?.segmented_image_base64 ||
        segmentData?.marked_image_base64 ||
        segmentData?.image_base64

      if (imageData) {
        markedImageData.value = imageData
      }

      // 显示分割信息
      aiResults.value = {
        status: 'success',
        data: {
          result: {
            objects_summary: '图片分割完成！',
            objects_list: segmentData?.marked_objects || segmentData?.objects || []
          }
        }
      }

      // 获取详细统计信息
      await getStatisticsInfo(file)
    } else {
      throw new Error('分割结果格式错误')
    }
  } catch (error) {
    console.error('AI标记失败:', error)
    aiError.value = `分割失败: ${(error as Error).message}`
  } finally {
    aiLoading.value = false
  }
}

// 关闭AI弹窗
const closeAIModal = () => {
  showAIModal.value = false
  aiResults.value = null
  aiError.value = ''
  showMarkedImage.value = false
  markedImageData.value = ''
}

// 获取统计信息
const getStatisticsInfo = async (file: File) => {
  try {
    // 创建FormData
    const formData = new FormData()
    formData.append('file', file)

    // 发送统计请求
    const response = await fetch(`${AI_CONFIG.baseUrl}/api/v1/objects/statistics`, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        Authorization: `Bearer ${AI_CONFIG.token}`,
        Accept: 'application/json'
      },
      body: formData
    })

    if (response.ok) {
      const result = await response.json()
      console.log('统计信息:', result)

      // 更新aiResults中的统计信息
      if (result.status === 'success' && result.data) {
        const statsData = result.data.result || result.data

        // 更新objects_summary为详细的统计信息
        if (aiResults.value?.data?.result) {
          console.log('Statistics API返回的数据:', statsData)
          console.log('API返回的objects_summary:', statsData.objects_summary)

          // 直接使用API返回的objects_summary，如果没有则使用格式化后的
          const finalSummary =
            statsData.objects_summary || formatStatisticsSummary(statsData)
          console.log('最终使用的summary:', finalSummary)

          aiResults.value.data.result.objects_summary = finalSummary
          aiResults.value.data.result.statistics = statsData
        }
      }
    }
  } catch (error) {
    console.error('获取统计信息失败:', error)
    // 统计失败不影响主流程
  }
}

// 格式化统计信息摘要
const formatStatisticsSummary = (statsData: any) => {
  if (!statsData || !statsData.objects) {
    return 'AI识别分割完成！'
  }

  const objectCount = statsData.objects.length
  const summary = `检测到 ${objectCount} 个构件: `

  const objectNames = statsData.objects
    .map((obj: any, index: number) => {
      const className = obj.class || '未知类别'
      const confidence = obj.confidence
        ? ` (${(obj.confidence * 100).toFixed(1)}%)`
        : ''
      return `${index + 1}. ${className}${confidence}`
    })
    .join('、')

  return summary + objectNames
}

// 获取统计信息显示
const getStatisticsDisplay = () => {
  console.log('getStatisticsDisplay被调用')
  console.log('aiResults.value:', aiResults.value)
  console.log('aiResults.value?.data?.result:', aiResults.value?.data?.result)
  console.log(
    'aiResults.value?.data?.result?.statistics:',
    aiResults.value?.data?.result?.statistics
  )
  console.log(
    'aiResults.value?.data?.result?.objects_summary:',
    aiResults.value?.data?.result?.objects_summary
  )

  if (!aiResults.value?.data?.result?.statistics) {
    const fallback = aiResults.value?.data?.result?.objects_summary || 'AI识别完成'
    console.log('使用fallback:', fallback)
    return fallback
  }

  const statsData = aiResults.value.data.result.statistics

  // 直接返回statistics接口的objects_summary字段
  if (statsData?.objects_summary) {
    console.log('找到statistics.objects_summary:', statsData.objects_summary)
    return statsData.objects_summary
  }

  // 如果没有objects_summary，使用默认信息
  const defaultInfo = aiResults.value?.data?.result?.objects_summary || 'AI识别完成'
  console.log('使用默认信息:', defaultInfo)
  return defaultInfo
}

// 获取物体名称列表
const getObjectNames = () => {
  if (!aiResults.value?.data?.result?.objects_list) {
    return '无'
  }

  const names = aiResults.value.data.result.objects_list.map((obj: any) => obj.name)
  return names.join('、')
}
</script>

<style scoped>
.xgrids-container {
  position: relative;
  width: 50vw;
  height: calc(100vh - 6rem);
  float: right;
  margin-top: 6rem;
}

.three-container {
  height: calc(100vh - 6rem);
  background: #022b4f;
  width: 50vw;
  float: right;
  position: relative;
  /* right: 220px; */
  z-index: 999;
}

.three-container canvas {
  width: 100% !important;
  height: 100% !important;
}

.vsleem-save {
  position: absolute;
  top: 20px;
  left: 20px;
  cursor: pointer;
  z-index: 999;
}

.vsleem-ai {
  position: absolute;
  top: 20px;
  left: 20px;
  cursor: pointer;
  z-index: 999;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.vsleem-ai:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

/* 按照图片设计的AI弹窗样式 */
.ai-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
  backdrop-filter: blur(2px);
}

.ai-modal {
  background: white;
  border-radius: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  max-width: 600px;
  width: 90%;
  max-height: 60vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 300px;
}

/* 头部样式 */
.modal-header {
  background: white;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 调试样式 - 确保文字可见 */
.modal-header h3 {
  margin: 0;
  font-size: 1.3em;
  font-weight: 500;
  color: #333 !important;
  background: rgba(255, 255, 255, 0.9);
  padding: 5px;
  border-radius: 3px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #666 !important;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 3px;
}

.close-btn:hover {
  color: #333;
}

/* 内容区域 */
.modal-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  min-height: 150px;
  max-height: 250px;
  overflow: hidden;
}

/* 加载区域 */
.loading-area {
  text-align: center;
  color: #666;
}

.loading-area .spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #e9ecef;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

.loading-area p {
  margin: 0;
  font-size: 1.1em;
  color: #333 !important;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.9);
  padding: 10px 15px;
  border-radius: 5px;
  border: 1px solid #e9ecef;
}

/* 错误区域 */
.error-area {
  text-align: center;
  color: #e74c3c;
  padding: 20px;
}

.error-area p {
  margin: 0;
  font-size: 1em;
}

/* 图片区域 */
.image-area {
  width: 93%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 0;
}

/* 底部结果 */
.modal-footer {
  background: white;
  padding: 15px 20px;
}

.recognition-results {
  color: #333 !important;
  font-size: 0.8rem;
  line-height: 1.4;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.9);
  padding: 10px;
  border-radius: 5px;
}

.statistics-info {
  margin-bottom: 8px;
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.85rem;
  line-height: 1.5;
}

.objects-list {
  font-size: 0.75rem;
  color: #7f8c8d;
  line-height: 1.4;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
