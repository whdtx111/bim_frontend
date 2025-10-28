/**
 * 独立的剖面线条生成工具
 * 可以直接在浏览器中使用，不依赖viewer的其他模块
 */

import {
    Plane,
    Vector3,
    Scene,
    Camera,
    WebGLRenderer,
    PerspectiveCamera,
    OrthographicCamera,
    LineBasicMaterial,
    BufferGeometry,
    LineSegments,
    BufferAttribute,
    Color,
    Mesh,
    BoxGeometry,
    SphereGeometry,
    CylinderGeometry
} from 'three'

export interface SimpleMeshData {
    positions: number[]
    indices: number[]
    visible?: boolean
}

export interface SectionLineOptions {
    color?: number
    lineWidth?: number
    width?: number
    height?: number
    backgroundColor?: string
}

export class StandaloneSectionLineTool {
    private static readonly OUTLINE_Z_OFFSET = 0.0001

    /**
     * 从简单的顶点和索引数据生成剖面线条图片
     * @param plane 剖面平面
     * @param meshData 网格数据
     * @param camera 相机
     * @param options 选项
     * @returns 图片的DataURL
     */
    public static generateSectionLineImage(
        plane: Plane,
        meshData: SimpleMeshData[],
        camera: Camera,
        options: SectionLineOptions = {}
    ): string {
        const {
            color = 0x047efb,
            lineWidth = 2,
            width = 1024,
            height = 768,
            backgroundColor = '#ffffff'
        } = options

        // 生成线条
        const lineSegments = this.generateSectionLines(plane, meshData, { color, lineWidth })

        // 渲染为图片
        return this.renderLineToImage(lineSegments, camera, width, height, backgroundColor)
    }

    /**
     * 生成剖面线条对象
     */
    private static generateSectionLines(
        plane: Plane,
        meshData: SimpleMeshData[],
        options: { color: number; lineWidth: number }
    ): LineSegments {
        const geometry = new BufferGeometry()
        const material = new LineBasicMaterial({
            color: new Color(options.color),
            linewidth: options.lineWidth
        })

        const lineSegments = new LineSegments(geometry, material)
        lineSegments.name = 'section-outline'
        lineSegments.frustumCulled = false
        lineSegments.renderOrder = 1

        // 计算剖面线条
        this.updatePlaneOutline(meshData, plane, lineSegments)

        return lineSegments
    }

    /**
     * 渲染线条为图片
     */
    private static renderLineToImage(
        lineSegments: LineSegments,
        camera: Camera,
        width: number,
        height: number,
        backgroundColor: string
    ): string {
        // 创建场景
        const scene = new Scene()
        scene.background = new Color(backgroundColor)
        scene.add(lineSegments)

        // 创建渲染器
        const renderer = new WebGLRenderer({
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

    /**
     * 计算剖面线条
     */
    private static updatePlaneOutline(
        meshData: SimpleMeshData[],
        plane: Plane,
        lineSegments: LineSegments
    ) {
        const tempVector = new Vector3()
        const tempLine = new Line3()
        const scratchBuffer: number[] = []
        const outlineOffset = this.OUTLINE_Z_OFFSET

        // 遍历所有网格数据
        for (const currentMesh of meshData) {
            if (currentMesh.visible === false) continue

            const positions = currentMesh.positions
            const indices = currentMesh.indices

            // 遍历所有三角形
            for (let i = 0; i < indices.length; i += 3) {
                const i1 = indices[i] * 3
                const i2 = indices[i + 1] * 3
                const i3 = indices[i + 2] * 3

                // 获取三角形的三个顶点
                const a = new Vector3(positions[i1], positions[i1 + 1], positions[i1 + 2])
                const b = new Vector3(positions[i2], positions[i2 + 1], positions[i2 + 2])
                const c = new Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2])

                const intersections: Vector3[] = []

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
                        this.addLineSegment(scratchBuffer, uniqueIntersections[0], uniqueIntersections[1])
                    }
                } else if (intersections.length === 2) {
                    this.addLineSegment(scratchBuffer, intersections[0], intersections[1])
                }
            }
        }

        // 创建几何体
        const geometry = lineSegments.geometry as BufferGeometry
        const positions = new Float32Array(scratchBuffer)

        geometry.setAttribute('position', new BufferAttribute(positions, 3))
        geometry.computeBoundingBox()
        geometry.computeBoundingSphere()

        lineSegments.visible = scratchBuffer.length > 0
    }

    /**
     * 添加线段到缓冲区
     */
    private static addLineSegment(buffer: number[], start: Vector3, end: Vector3) {
        buffer.push(
            start.x, start.y, start.z,
            end.x, end.y, end.z
        )
    }

    /**
     * 移除重复的点
     */
    private static removeDuplicatePoints(points: Vector3[]): Vector3[] {
        const uniquePoints: Vector3[] = []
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

    /**
     * 工具方法：从Three.js Mesh对象创建简单网格数据
     */
    public static meshToSimpleData(mesh: Mesh): SimpleMeshData {
        const geometry = mesh.geometry
        return {
            positions: Array.from(geometry.attributes.position.array),
            indices: geometry.index ? Array.from(geometry.index.array) : [],
            visible: mesh.visible
        }
    }

    /**
     * 工具方法：创建简单的几何体数据
     */
    public static createBoxData(width: number = 1, height: number = 1, depth: number = 1): SimpleMeshData {
        const geometry = new BoxGeometry(width, height, depth)
        return {
            positions: Array.from(geometry.attributes.position.array),
            indices: geometry.index ? Array.from(geometry.index.array) : [],
            visible: true
        }
    }

    public static createSphereData(radius: number = 1, segments: number = 32): SimpleMeshData {
        const geometry = new SphereGeometry(radius, segments, segments)
        return {
            positions: Array.from(geometry.attributes.position.array),
            indices: geometry.index ? Array.from(geometry.index.array) : [],
            visible: true
        }
    }

    public static createCylinderData(radius: number = 1, height: number = 2, segments: number = 32): SimpleMeshData {
        const geometry = new CylinderGeometry(radius, radius, height, segments)
        return {
            positions: Array.from(geometry.attributes.position.array),
            indices: geometry.index ? Array.from(geometry.index.array) : [],
            visible: true
        }
    }

    /**
     * 工具方法：创建常用的剖面平面
     */
    public static createPlane(normal: Vector3, constant: number = 0): Plane {
        return new Plane(normal.clone().normalize(), constant)
    }

    public static createXYPlane(z: number = 0): Plane {
        return new Plane(new Vector3(0, 0, 1), z)
    }

    public static createXZPlane(y: number = 0): Plane {
        return new Plane(new Vector3(0, 1, 0), y)
    }

    public static createYZPlane(x: number = 0): Plane {
        return new Plane(new Vector3(1, 0, 0), x)
    }

    /**
     * 工具方法：创建相机
     */
    public static createPerspectiveCamera(
        fov: number = 75,
        aspect: number = 1,
        near: number = 0.1,
        far: number = 1000,
        position: Vector3 = new Vector3(5, 5, 5),
        lookAt: Vector3 = new Vector3(0, 0, 0)
    ): PerspectiveCamera {
        const camera = new PerspectiveCamera(fov, aspect, near, far)
        camera.position.copy(position)
        camera.lookAt(lookAt)
        return camera
    }

    public static createOrthographicCamera(
        left: number = -3,
        right: number = 3,
        top: number = 3,
        bottom: number = -3,
        near: number = 0.1,
        far: number = 1000,
        position: Vector3 = new Vector3(3, 3, 3),
        lookAt: Vector3 = new Vector3(0, 0, 0)
    ): OrthographicCamera {
        const camera = new OrthographicCamera(left, right, top, bottom, near, far)
        camera.position.copy(position)
        camera.lookAt(lookAt)
        return camera
    }
}

// 使用示例
export function createExampleUsage() {
    return {
        // 示例1：简单的立方体剖面
        async simpleBoxSection() {
            const boxData = StandaloneSectionLineTool.createBoxData(2, 2, 2)
            const plane = StandaloneSectionLineTool.createXYPlane(0) // Z=0平面
            const camera = StandaloneSectionLineTool.createPerspectiveCamera()

            return StandaloneSectionLineTool.generateSectionLineImage(
                plane,
                [boxData],
                camera,
                {
                    width: 800,
                    height: 600,
                    backgroundColor: '#ffffff',
                    color: 0x047efb,
                    lineWidth: 3
                }
            )
        },

        // 示例2：多个几何体的剖面
        async multipleGeometrySection() {
            const boxData = StandaloneSectionLineTool.createBoxData(1, 1, 1)
            const sphereData = StandaloneSectionLineTool.createSphereData(0.5)
            const cylinderData = StandaloneSectionLineTool.createCylinderData(0.3, 1)

            const plane = StandaloneSectionLineTool.createPlane(new Vector3(1, 1, 0), 0)
            const camera = StandaloneSectionLineTool.createOrthographicCamera()

            return StandaloneSectionLineTool.generateSectionLineImage(
                plane,
                [boxData, sphereData, cylinderData],
                camera,
                {
                    width: 1024,
                    height: 768,
                    backgroundColor: '#f0f0f0',
                    color: 0x047efb,
                    lineWidth: 2
                }
            )
        }
    }
}
