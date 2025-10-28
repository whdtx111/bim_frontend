import {
    Box3,
    Color,
    DynamicDrawUsage,
    InterleavedBufferAttribute,
    Line3,
    Material,
    Plane,
    Vector2,
    Vector3,
    Scene,
    Camera,
    WebGLRenderer,
    PerspectiveCamera,
    OrthographicCamera,
    LineBasicMaterial,
    BufferGeometry,
    LineSegments,
    BufferAttribute
} from 'three'

export interface SectionLineOptions {
    color?: number
    lineWidth?: number
    resolution?: Vector2
    worldUnits?: boolean
}

export interface MeshData {
    positions: Float32Array
    indices: Uint32Array | Uint16Array
    material?: Material
    visible?: boolean
}

export class SectionLineGenerator {
    private static readonly INITIAL_BUFFER_SIZE = 60000 // Must be a multiple of 6
    private static readonly OUTLINE_Z_OFFSET = 0.0001

    private tmpVec: Vector3 = new Vector3()
    private up: Vector3 = new Vector3(0, 1, 0)
    private down: Vector3 = new Vector3(0, -1, 0)
    private left: Vector3 = new Vector3(-1, 0, 0)
    private right: Vector3 = new Vector3(1, 0, 0)
    private forward: Vector3 = new Vector3(0, 0, 1)
    private back: Vector3 = new Vector3(0, 0, -1)

    private defaultOptions: SectionLineOptions = {
        color: 0x047efb, // 蓝色
        lineWidth: 2,
        resolution: new Vector2(1513, 1306),
        worldUnits: false
    }

    /**
     * 根据剖面平面和网格数据生成剖面线条
     * @param plane 剖面平面
     * @param meshData 网格数据数组
     * @param options 线条选项
     * @returns 生成的线条对象
     */
    public generateSectionLines(
        plane: Plane,
        meshData: MeshData[],
        options: SectionLineOptions = {}
    ): LineSegments {
        const opts = { ...this.defaultOptions, ...options }

        // 创建线条几何体
        const geometry = new BufferGeometry()

        // 创建线条材质
        const material = this.createLineMaterial(opts)

        // 创建线条对象
        const lineSegments = new LineSegments(geometry, material)
        lineSegments.name = 'section-outline'
        lineSegments.frustumCulled = false
        lineSegments.renderOrder = 1

        // 计算剖面线条
        this.updatePlaneOutline(meshData, plane, lineSegments, opts)

        return lineSegments
    }

    /**
     * 将线条渲染为图片
     * @param lineSegments 线条对象
     * @param camera 相机
     * @param width 图片宽度
     * @param height 图片高度
     * @param backgroundColor 背景颜色
     * @returns 图片的DataURL
     */
    public renderLineToImage(
        lineSegments: LineSegments,
        camera: Camera,
        width: number = 1024,
        height: number = 768,
        backgroundColor: string = '#ffffff'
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
     * 一键生成剖面线条图片
     * @param plane 剖面平面
     * @param meshData 网格数据
     * @param camera 相机
     * @param options 选项
     * @returns 图片的DataURL
     */
    public generateSectionLineImage(
        plane: Plane,
        meshData: MeshData[],
        camera: Camera,
        options: SectionLineOptions & {
            width?: number
            height?: number
            backgroundColor?: string
        } = {}
    ): string {
        const {
            width = 1024,
            height = 768,
            backgroundColor = '#ffffff',
            ...lineOptions
        } = options

        // 生成线条
        const lineSegments = this.generateSectionLines(plane, meshData, lineOptions)

        // 渲染为图片
        return this.renderLineToImage(lineSegments, camera, width, height, backgroundColor)
    }

    private createLineMaterial(options: SectionLineOptions): LineBasicMaterial {
        const material = new LineBasicMaterial({
            color: new Color(options.color),
            linewidth: options.lineWidth || 2,
            transparent: false,
            opacity: 1
        })

        material.color.convertSRGBToLinear()
        return material
    }

    private updatePlaneOutline(
        meshData: MeshData[],
        plane: Plane,
        lineSegments: LineSegments,
        options: SectionLineOptions
    ) {
        const tempVector = new Vector3()
        const tempVector1 = new Vector3()
        const tempVector2 = new Vector3()
        const tempVector3 = new Vector3()
        const tempVector4 = new Vector3()
        const tempLine = new Line3()

        const scratchBuffer = new Array<number>()
        const outlineOffset = SectionLineGenerator.OUTLINE_Z_OFFSET

        // 遍历所有网格数据
        for (let b = 0; b < meshData.length; b++) {
            const currentMesh = meshData[b]

            // 跳过不可见的网格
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
                    tempVector.add(
                        tempVector4.copy(plane.normal).multiplyScalar(-outlineOffset)
                    )
                    intersections.push(tempVector.clone())
                }

                tempLine.start.copy(b)
                tempLine.end.copy(c)
                if (plane.intersectLine(tempLine, tempVector)) {
                    tempVector.add(
                        tempVector4.copy(plane.normal).multiplyScalar(-outlineOffset)
                    )
                    intersections.push(tempVector.clone())
                }

                tempLine.start.copy(c)
                tempLine.end.copy(a)
                if (plane.intersectLine(tempLine, tempVector)) {
                    tempVector.add(
                        tempVector4.copy(plane.normal).multiplyScalar(-outlineOffset)
                    )
                    intersections.push(tempVector.clone())
                }

                // 处理特殊情况：平面通过顶点和边的情况
                if (intersections.length === 3) {
                    // 检查是否有重复的交点
                    const uniqueIntersections = this.removeDuplicatePoints(intersections)
                    if (uniqueIntersections.length === 2) {
                        // 添加线段
                        scratchBuffer.push(
                            uniqueIntersections[0].x, uniqueIntersections[0].y, uniqueIntersections[0].z,
                            uniqueIntersections[1].x, uniqueIntersections[1].y, uniqueIntersections[1].z
                        )
                    }
                } else if (intersections.length === 2) {
                    // 添加线段
                    scratchBuffer.push(
                        intersections[0].x, intersections[0].y, intersections[0].z,
                        intersections[1].x, intersections[1].y, intersections[1].z
                    )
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

    private removeDuplicatePoints(points: Vector3[]): Vector3[] {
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
}
