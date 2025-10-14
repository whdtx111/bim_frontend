import { Vector3 } from 'three'
import {
    CSS3DObject,
    CSS3DRenderer
} from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import {
    CSS2DObject,
    CSS2DRenderer
} from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { Extension } from './Extension.js'
import { IViewer, ObjectLayers, ViewerEvent } from '../../IViewer.js'

export interface LabelData {
    id: string
    position: Vector3
    content: HTMLElement | string
    type: '2d' | '3d'
    labelObject?: CSS2DObject | CSS3DObject
}

export class LabellingExtension extends Extension {
    private labelRenderer: CSS3DRenderer
    private label2dRenderer: CSS2DRenderer
    private labels: Map<string, LabelData> = new Map()
    private isInitialized = false

    public set enabled(value: boolean) {
        this._enabled = value
        if (this.isInitialized) {
            this.labelRenderer.domElement.style.display = value ? 'block' : 'none'
            this.label2dRenderer.domElement.style.display = value ? 'block' : 'none'
        }
    }

    public constructor(viewer: IViewer) {
        super(viewer)
        this.labelRenderer = new CSS3DRenderer()
        this.label2dRenderer = new CSS2DRenderer()
        this.setupRenderers()
    }

    private setupRenderers() {
        // Setup 3D label renderer
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight)
        this.labelRenderer.domElement.style.position = 'absolute'
        this.labelRenderer.domElement.style.top = '0px'
        this.labelRenderer.domElement.style.pointerEvents = 'none'
        this.labelRenderer.domElement.style.zIndex = '1'

        // Setup 2D label renderer
        // 重要：渲染器本身的 pointer-events 必须设置为 'none'，
        // 否则会阻止点击穿透到下层的 viewer，影响构件选择功能
        this.label2dRenderer.setSize(window.innerWidth, window.innerHeight)
        this.label2dRenderer.domElement.style.position = 'absolute'
        this.label2dRenderer.domElement.style.top = '0px'
        this.label2dRenderer.domElement.style.pointerEvents = 'none'
        this.label2dRenderer.domElement.style.zIndex = '2'

        // Wait for viewer to be ready before adding renderers
        this.viewer.on(ViewerEvent.LoadComplete, () => {
            this.initializeRenderers()
        })
    }

    private initializeRenderers() {
        if (this.isInitialized) return

        const container = this.viewer.getContainer()
        if (container) {
            container.appendChild(this.labelRenderer.domElement)
            container.appendChild(this.label2dRenderer.domElement)
            this.isInitialized = true

            // Set initial display state based on enabled status
            this.labelRenderer.domElement.style.display = this._enabled ? 'block' : 'none'
            this.label2dRenderer.domElement.style.display = this._enabled ? 'block' : 'none'
        }
    }

    public onRender() {
        if (!this._enabled || !this.isInitialized) return

        const renderer = this.viewer.getRenderer()
        const camera = renderer.renderingCamera

        if (camera) {
            this.labelRenderer.render(renderer.scene, camera)
            this.label2dRenderer.render(renderer.scene, camera)
        }
    }

    public onResize() {
        const container = this.viewer.getContainer()
        if (container) {
            const width = container.clientWidth
            const height = container.clientHeight
            this.labelRenderer.setSize(width, height)
            this.label2dRenderer.setSize(width, height)
        }
    }

    /**
     * Add a 3D label to the scene
     * @param id Unique identifier for the label
     * @param content HTML element or string content
     * @param position Position in 3D space
     * @returns The created label data
     */
    public add3dLabel(
        id: string,
        content: HTMLElement | string,
        position: Vector3
    ): LabelData {
        // 如果还未初始化，尝试立即初始化
        if (!this.isInitialized) {
            this.initializeRenderers()
        }

        // Remove existing label with same id
        if (this.labels.has(id)) {
            this.removeLabel(id)
        }

        const labelDiv = document.createElement('div')
        labelDiv.className = 'label-3d'
        labelDiv.style.pointerEvents = 'auto'

        if (typeof content === 'string') {
            labelDiv.textContent = content
        } else {
            labelDiv.appendChild(content)
        }

        const labelObject = new CSS3DObject(labelDiv)
        labelObject.position.copy(position)
        labelObject.scale.set(0.01, 0.01, 0.01)
        labelObject.rotation.x = Math.PI / 2
        labelObject.rotation.y = Math.PI
        labelObject.layers.set(ObjectLayers.OVERLAY)

        this.viewer.getRenderer().scene.add(labelObject)

        const labelData: LabelData = {
            id,
            position: position.clone(),
            content: typeof content === 'string' ? content : content.cloneNode(true) as HTMLElement,
            type: '3d',
            labelObject
        }

        this.labels.set(id, labelData)
        return labelData
    }

    /**
     * Add a 2D label to the scene
     * @param id Unique identifier for the label
     * @param content HTML element or string content
     * @param position Position in 3D space
     * @returns The created label data
     */
    public add2dLabel(
        id: string,
        content: HTMLElement | string,
        position: Vector3
    ): LabelData {
        // 如果还未初始化，尝试立即初始化
        if (!this.isInitialized) {
            this.initializeRenderers()
        }

        // Remove existing label with same id
        if (this.labels.has(id)) {
            this.removeLabel(id)
        }

        const labelDiv = document.createElement('div')
        labelDiv.className = 'label-2d'
        labelDiv.style.pointerEvents = 'auto'
        labelDiv.style.padding = '8px 12px'
        labelDiv.style.background = 'rgba(255, 255, 255, 0.9)'
        labelDiv.style.borderRadius = '4px'
        labelDiv.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)'
        labelDiv.style.fontSize = '14px'
        labelDiv.style.fontFamily = 'Arial, sans-serif'
        labelDiv.style.whiteSpace = 'nowrap'

        if (typeof content === 'string') {
            labelDiv.textContent = content
        } else {
            labelDiv.appendChild(content)
        }

        const labelObject = new CSS2DObject(labelDiv)
        labelObject.position.copy(position)
        labelObject.layers.set(ObjectLayers.OVERLAY)

        this.viewer.getRenderer().scene.add(labelObject)

        const labelData: LabelData = {
            id,
            position: position.clone(),
            content: typeof content === 'string' ? content : content.cloneNode(true) as HTMLElement,
            type: '2d',
            labelObject
        }

        this.labels.set(id, labelData)
        return labelData
    }

    /**
     * Remove a label by its id
     * @param id The label id to remove
     */
    public removeLabel(id: string): boolean {
        const labelData = this.labels.get(id)
        if (!labelData) return false

        if (labelData.labelObject) {
            this.viewer.getRenderer().scene.remove(labelData.labelObject)
        }

        this.labels.delete(id)
        return true
    }

    /**
     * Get all labels
     */
    public getLabels(): LabelData[] {
        return Array.from(this.labels.values())
    }

    /**
     * Get a specific label by id
     */
    public getLabel(id: string): LabelData | undefined {
        return this.labels.get(id)
    }

    /**
     * Clear all labels
     */
    public clearLabels(): void {
        this.labels.forEach((labelData) => {
            if (labelData.labelObject) {
                this.viewer.getRenderer().scene.remove(labelData.labelObject)
            }
        })
        this.labels.clear()
    }

    /**
     * Update label position
     */
    public updateLabelPosition(id: string, position: Vector3): boolean {
        const labelData = this.labels.get(id)
        if (!labelData || !labelData.labelObject) return false

        labelData.labelObject.position.copy(position)
        labelData.position.copy(position)
        return true
    }
}

