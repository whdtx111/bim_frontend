import {
    Plane,
    Vector3,
    PerspectiveCamera,
    OrthographicCamera,
    Mesh,
    BoxGeometry,
    MeshBasicMaterial,
    SphereGeometry
} from 'three'
import { SectionLineGenerator, MeshData } from './SectionLineGenerator.js'

/**
 * 使用示例：如何生成剖面线条图片
 */
export class SectionLineGeneratorExample {
    private generator: SectionLineGenerator

    constructor() {
        this.generator = new SectionLineGenerator()
    }

    /**
     * 示例1：从简单的几何体生成剖面线条
     */
    public async generateFromSimpleGeometry(): Promise<string> {
        // 创建一个简单的立方体网格数据
        const boxGeometry = new BoxGeometry(2, 2, 2)
        const boxMesh = new Mesh(boxGeometry, new MeshBasicMaterial())

        const meshData: MeshData = {
            positions: boxGeometry.attributes.position.array as Float32Array,
            indices: boxGeometry.index?.array as Uint16Array || new Uint16Array(),
            visible: true
        }

        // 创建一个剖面平面（Y=0的平面）
        const plane = new Plane(new Vector3(0, 1, 0), 0)

        // 创建相机
        const camera = new PerspectiveCamera(75, 1, 0.1, 1000)
        camera.position.set(5, 5, 5)
        camera.lookAt(0, 0, 0)

        // 生成剖面线条图片
        const imageDataURL = this.generator.generateSectionLineImage(
            plane,
            [meshData],
            camera,
            {
                width: 800,
                height: 600,
                backgroundColor: '#ffffff',
                color: 0x047efb, // 蓝色
                lineWidth: 3
            }
        )

        return imageDataURL
    }

    /**
     * 示例2：从多个几何体生成剖面线条
     */
    public async generateFromMultipleGeometry(): Promise<string> {
        // 创建多个几何体
        const boxGeometry = new BoxGeometry(1, 1, 1)
        const sphereGeometry = new SphereGeometry(0.5, 32, 32)

        const meshDataArray: MeshData[] = [
            {
                positions: boxGeometry.attributes.position.array as Float32Array,
                indices: boxGeometry.index?.array as Uint16Array || new Uint16Array(),
                visible: true
            },
            {
                positions: sphereGeometry.attributes.position.array as Float32Array,
                indices: sphereGeometry.index?.array as Uint16Array || new Uint16Array(),
                visible: true
            }
        ]

        // 创建一个倾斜的剖面平面
        const plane = new Plane(new Vector3(1, 1, 0).normalize(), 0)

        // 创建相机
        const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 1000)
        camera.position.set(3, 3, 3)
        camera.lookAt(0, 0, 0)

        // 生成剖面线条图片
        const imageDataURL = this.generator.generateSectionLineImage(
            plane,
            meshDataArray,
            camera,
            {
                width: 1024,
                height: 768,
                backgroundColor: '#f0f0f0',
                color: 0x047efb, // 蓝色
                lineWidth: 2
            }
        )

        return imageDataURL
    }

    /**
     * 示例3：分步骤生成（先生成线条，再渲染为图片）
     */
    public async generateStepByStep(): Promise<string> {
        // 创建几何体
        const boxGeometry = new BoxGeometry(2, 2, 2)
        const meshData: MeshData = {
            positions: boxGeometry.attributes.position.array as Float32Array,
            indices: boxGeometry.index?.array as Uint16Array || new Uint16Array(),
            visible: true
        }

        // 创建剖面平面
        const plane = new Plane(new Vector3(0, 0, 1), 0)

        // 第一步：生成线条对象
        const lineSegments = this.generator.generateSectionLines(
            plane,
            [meshData],
            {
                color: 0x047efb,
                lineWidth: 2
            }
        )

        // 第二步：创建相机
        const camera = new PerspectiveCamera(75, 1, 0.1, 1000)
        camera.position.set(4, 4, 4)
        camera.lookAt(0, 0, 0)

        // 第三步：渲染为图片
        const imageDataURL = this.generator.renderLineToImage(
            lineSegments,
            camera,
            800,
            600,
            '#ffffff'
        )

        return imageDataURL
    }

    /**
     * 示例4：从现有的Three.js Mesh对象生成剖面线条
     */
    public async generateFromMesh(mesh: Mesh): Promise<string> {
        // 从Mesh对象提取数据
        const geometry = mesh.geometry
        const meshData: MeshData = {
            positions: geometry.attributes.position.array as Float32Array,
            indices: geometry.index?.array as Uint16Array || new Uint16Array(),
            material: mesh.material as any,
            visible: mesh.visible
        }

        // 创建剖面平面
        const plane = new Plane(new Vector3(0, 1, 0), 0)

        // 创建相机
        const camera = new PerspectiveCamera(75, 1, 0.1, 1000)
        camera.position.set(5, 5, 5)
        camera.lookAt(0, 0, 0)

        // 生成剖面线条图片
        const imageDataURL = this.generator.generateSectionLineImage(
            plane,
            [meshData],
            camera,
            {
                width: 800,
                height: 600,
                backgroundColor: '#ffffff',
                color: 0x047efb,
                lineWidth: 2
            }
        )

        return imageDataURL
    }

    /**
     * 工具方法：将图片保存到文件
     */
    public saveImageToFile(dataURL: string, filename: string = 'section-line.png'): void {
        const link = document.createElement('a')
        link.download = filename
        link.href = dataURL
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    /**
     * 工具方法：在页面上显示图片
     */
    public displayImage(dataURL: string, containerId: string): void {
        const container = document.getElementById(containerId)
        if (container) {
            const img = document.createElement('img')
            img.src = dataURL
            img.style.maxWidth = '100%'
            img.style.height = 'auto'
            container.appendChild(img)
        }
    }
}

// 使用示例
export async function runExample() {
    const example = new SectionLineGeneratorExample()

    try {
        // 生成简单几何体的剖面线条
        const image1 = await example.generateFromSimpleGeometry()
        console.log('Generated image 1:', image1)

        // 生成多个几何体的剖面线条
        const image2 = await example.generateFromMultipleGeometry()
        console.log('Generated image 2:', image2)

        // 分步骤生成
        const image3 = await example.generateStepByStep()
        console.log('Generated image 3:', image3)

        // 保存图片到文件
        example.saveImageToFile(image1, 'simple-geometry-section.png')
        example.saveImageToFile(image2, 'multiple-geometry-section.png')
        example.saveImageToFile(image3, 'step-by-step-section.png')

    } catch (error) {
        console.error('Error generating section line images:', error)
    }
}
