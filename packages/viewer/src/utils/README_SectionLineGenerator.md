# 剖面线条生成器

这个工具包提供了从 3D 几何体生成剖面线条并导出为图片的功能。它基于 viewer 中的`SectionOutlines.ts`功能，但被提取为独立的工具。

## 文件说明

### 1. SectionLineGenerator.ts

完整的剖面线条生成器，支持复杂的几何体处理和高级渲染选项。

### 2. StandaloneSectionLineTool.ts

简化的独立工具，可以直接在浏览器中使用，不依赖 viewer 的其他模块。

### 3. SectionLineGeneratorExample.ts

使用示例，展示如何使用剖面线条生成器。

## 快速开始

### 使用独立工具（推荐）

```typescript
import { StandaloneSectionLineTool } from './StandaloneSectionLineTool.js'

// 创建简单的立方体数据
const boxData = StandaloneSectionLineTool.createBoxData(2, 2, 2)

// 创建剖面平面（Z=0平面）
const plane = StandaloneSectionLineTool.createXYPlane(0)

// 创建相机
const camera = StandaloneSectionLineTool.createPerspectiveCamera()

// 生成剖面线条图片
const imageDataURL = StandaloneSectionLineTool.generateSectionLineImage(
  plane,
  [boxData],
  camera,
  {
    width: 800,
    height: 600,
    backgroundColor: '#ffffff',
    color: 0x047efb, // 蓝色
    lineWidth: 3
  }
)

// 保存图片
const link = document.createElement('a')
link.download = 'section-line.png'
link.href = imageDataURL
link.click()
```

### 使用完整生成器

```typescript
import { SectionLineGenerator } from './SectionLineGenerator.js'

const generator = new SectionLineGenerator()

// 从Three.js Mesh对象生成
const mesh = new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial())
const meshData = {
  positions: mesh.geometry.attributes.position.array as Float32Array,
  indices: (mesh.geometry.index?.array as Uint16Array) || new Uint16Array(),
  visible: mesh.visible
}

const plane = new Plane(new Vector3(0, 0, 1), 0)
const camera = new PerspectiveCamera(75, 1, 0.1, 1000)

const imageDataURL = generator.generateSectionLineImage(plane, [meshData], camera, {
  width: 800,
  height: 600,
  backgroundColor: '#ffffff',
  color: 0x047efb,
  lineWidth: 2
})
```

## API 参考

### StandaloneSectionLineTool

#### 主要方法

- `generateSectionLineImage(plane, meshData, camera, options)` - 一键生成剖面线条图片
- `createBoxData(width, height, depth)` - 创建立方体数据
- `createSphereData(radius, segments)` - 创建球体数据
- `createCylinderData(radius, height, segments)` - 创建圆柱体数据
- `createXYPlane(z)` - 创建 XY 平面（Z=常数）
- `createXZPlane(y)` - 创建 XZ 平面（Y=常数）
- `createYZPlane(x)` - 创建 YZ 平面（X=常数）
- `createPerspectiveCamera(fov, aspect, near, far, position, lookAt)` - 创建透视相机
- `createOrthographicCamera(left, right, top, bottom, near, far, position, lookAt)` - 创建正交相机

#### 选项参数

```typescript
interface SectionLineOptions {
  color?: number // 线条颜色（十六进制）
  lineWidth?: number // 线条宽度
  width?: number // 图片宽度
  height?: number // 图片高度
  backgroundColor?: string // 背景颜色
}
```

### SectionLineGenerator

#### 主要方法

- `generateSectionLines(plane, meshData, options)` - 生成线条对象
- `renderLineToImage(lineSegments, camera, width, height, backgroundColor)` - 渲染线条为图片
- `generateSectionLineImage(plane, meshData, camera, options)` - 一键生成图片

## 使用场景

1. **建筑剖面图生成** - 从建筑模型生成剖面线条图
2. **工程图纸** - 生成技术图纸的剖面视图
3. **教学演示** - 展示 3D 模型的内部结构
4. **文档生成** - 自动生成包含剖面图的报告

## 注意事项

1. **性能考虑** - 对于大型几何体，生成过程可能需要一些时间
2. **内存使用** - 生成的图片会占用内存，使用后及时清理
3. **浏览器兼容性** - 需要支持 WebGL 的现代浏览器
4. **精度** - 线条生成基于浮点运算，可能存在微小的精度误差

## 扩展功能

### 自定义几何体

```typescript
// 创建自定义几何体数据
const customMeshData = {
  positions: [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], // 顶点坐标
  indices: [0, 1, 2, 0, 2, 3], // 三角形索引
  visible: true
}
```

### 批量生成

```typescript
// 生成多个不同角度的剖面图
const planes = [
  StandaloneSectionLineTool.createXYPlane(0),
  StandaloneSectionLineTool.createXYPlane(0.5),
  StandaloneSectionLineTool.createXYPlane(1)
]

const images = await Promise.all(
  planes.map((plane) =>
    StandaloneSectionLineTool.generateSectionLineImage(plane, [meshData], camera)
  )
)
```

## 故障排除

### 常见问题

1. **没有生成线条** - 检查剖面平面是否与几何体相交
2. **图片空白** - 检查相机位置和朝向
3. **线条不连续** - 可能是几何体精度问题，尝试调整容差
4. **性能问题** - 减少几何体复杂度或降低图片分辨率

### 调试技巧

```typescript
// 启用调试模式
const lineSegments = generator.generateSectionLines(plane, meshData, options)
console.log('Generated lines:', lineSegments.geometry.attributes.position.count / 2)
```

## 许可证

此工具基于 viewer 项目的许可证。
