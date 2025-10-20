import { Vector3 } from 'three'
import { Extension } from './Extension.js'
import { IViewer, ViewerEvent } from '../../index.js'

export interface LabelData {
    id: string
    position: Vector3
    content: HTMLElement | string
    labelElement: HTMLElement
}

export class LabellingExtension extends Extension {
    private labels: Map<string, LabelData> = new Map()
    private container: HTMLElement | null = null
    private isInitialized: boolean = false

    public constructor(viewer: IViewer) {
        super(viewer)
        this.setup()
    }

    private setup() {
        // 等待viewer加载完成
        this.viewer.on(ViewerEvent.LoadComplete, () => {
            this.initialize()
        })
    }

    private initialize() {
        if (this.isInitialized) return

        this.container = this.viewer.getContainer()
        if (this.container) {
            console.log('LabellingExtension: 初始化完成')
            this.isInitialized = true
        } else {
            console.warn('LabellingExtension: 容器未找到，无法初始化')
        }
    }

    public onRender() {
        if (!this.isInitialized) {
            console.log('LabellingExtension: 未初始化')
            return
        }

        if (this.labels.size === 0) {
            return
        }

        const camera = this.viewer.getRenderer().renderingCamera
        if (!camera) {
            console.log('LabellingExtension: 相机未找到')
            return
        }

        // 更新所有标签的位置
        this.labels.forEach((labelData) => {
            this.updateLabelScreenPosition(labelData, camera)
        })
    }

    private updateLabelScreenPosition(labelData: LabelData, camera: any) {
        const canvas = this.viewer.getContainer()

        if (!canvas) {
            console.log('LabellingExtension: 容器未找到')
            return
        }

        // console.log('LabellingExtension: 获取容器成功', canvas)

        // 将3D世界坐标转换为屏幕坐标
        const screenPosition = this.worldToScreen(labelData.position, camera, canvas)

        if (screenPosition) {
            // 更新标签的屏幕位置
            labelData.labelElement.style.position = 'absolute'
            labelData.labelElement.style.left = `${screenPosition.x}px`
            labelData.labelElement.style.top = `${screenPosition.y}px`
            labelData.labelElement.style.transform = 'translate(-50%, -50%)'
            labelData.labelElement.style.pointerEvents = 'auto'
            labelData.labelElement.style.display = 'block'
        } else {
            // 如果标签在相机后面，隐藏它
            labelData.labelElement.style.display = 'none'
        }
    }

    private worldToScreen(worldPosition: Vector3, camera: any, canvas: HTMLElement): { x: number; y: number } | null {
        try {
            // console.log('worldToScreen 开始:', { worldPosition, camera, canvas })

            // 创建临时向量来避免修改原始位置
            const vector = worldPosition.clone()

            // 将世界坐标投影到相机空间
            vector.project(camera)

            // 检查是否在相机前面（z值在-1到1之间）
            if (vector.z > 1) {
                console.log('标签在相机后面，隐藏标签')
                return null // 在相机后面
            }

            // 转换为屏幕坐标
            const x = (vector.x * 0.5 + 0.5) * canvas.clientWidth
            const y = (vector.y * -0.5 + 0.5) * canvas.clientHeight

            // console.log('坐标转换:', {
            //     world: worldPosition,
            //     projected: vector,
            //     screen: { x, y },
            //     canvasSize: { width: canvas.clientWidth, height: canvas.clientHeight }
            // })

            return { x, y }
        } catch (error) {
            console.error('坐标转换失败:', error)
            return null
        }
    }

    public add2dLabel(id: string, content: HTMLElement | string, position: Vector3): LabelData {
        console.log('LabellingExtension.add2dLabel 被调用', {
            id,
            position: { x: position.x, y: position.y, z: position.z },
            isInitialized: this.isInitialized,
            hasContainer: !!this.container
        })

        // 如果还未初始化，尝试立即初始化
        if (!this.isInitialized) {
            console.log('标签系统未初始化，尝试立即初始化')
            this.initialize()
        }

        // 移除已存在的标签
        if (this.labels.has(id)) {
            this.removeLabel(id)
        }

        if (!this.container) {
            console.error('容器未找到，无法创建标签')
            throw new Error('容器未找到')
        }

        // 创建标签DOM元素 - 如果content是HTMLElement直接使用，如果是字符串创建div包装
        let labelElement: HTMLElement

        if (typeof content === 'string') {
            // 字符串内容，创建div包装
            const div = document.createElement('div')
            div.className = 'label-2d'
            div.textContent = content
            div.style.cssText = `
                position: absolute;
                padding: 8px 12px;
                background: rgba(255, 255, 255, 0.9);
                border-radius: 4px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                font-size: 14px;
                font-family: Arial, sans-serif;
                white-space: nowrap;
                color: black;
                z-index: 1000;
                pointer-events: auto;
                display: none;
            `
            labelElement = div
        } else {
            // HTMLElement内容，直接使用，只添加必要的定位样式
            labelElement = content
            labelElement.style.position = 'absolute'
            labelElement.style.zIndex = '1000'
            labelElement.style.display = 'none'
        }

        // 添加到容器
        this.container.appendChild(labelElement)

        const labelData: LabelData = {
            id,
            position: position.clone(),
            content: typeof content === 'string' ? content : content.cloneNode(true) as HTMLElement,
            labelElement
        }

        this.labels.set(id, labelData)
        console.log('标签创建完成，当前标签数量:', this.labels.size)

        return labelData
    }

    public removeLabel(id: string) {
        const labelData = this.labels.get(id)
        if (labelData) {
            // 从DOM中移除
            if (labelData.labelElement && labelData.labelElement.parentNode) {
                labelData.labelElement.parentNode.removeChild(labelData.labelElement)
            }
            this.labels.delete(id)
            console.log('标签已移除:', id)
        }
    }

    public getLabel(id: string): LabelData | undefined {
        return this.labels.get(id)
    }

    public getLabels(): LabelData[] {
        return Array.from(this.labels.values())
    }

    public clearLabels() {
        this.labels.forEach((labelData) => {
            if (labelData.labelElement && labelData.labelElement.parentNode) {
                labelData.labelElement.parentNode.removeChild(labelData.labelElement)
            }
        })
        this.labels.clear()
        console.log('所有标签已清除')
    }

    public updateLabelPosition(id: string, newPosition: Vector3) {
        const labelData = this.labels.get(id)
        if (labelData) {
            labelData.position.copy(newPosition)
        }
    }

    public onResize() {
        // 不需要特殊处理，因为使用的是绝对定位
        console.log('LabellingExtension: 窗口大小改变')
    }
}