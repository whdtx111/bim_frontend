import { type ExtendedIntersection } from '../objects/SpeckleRaycaster.js'
import { Extension } from './Extension.js'
import { NodeRenderView } from '../tree/NodeRenderView.js'
import { Material, Vector2 } from 'three'
import { InputEvent } from '../input/Input.js'
import { MathUtils } from 'three'
import {
  type IViewer,
  ObjectLayers,
  type SelectionEvent,
  UpdateFlags,
  ViewerEvent
} from '../../IViewer.js'
import Materials, {
  type DisplayStyle,
  type RenderMaterial
} from '../materials/Materials.js'
import { StencilOutlineType } from '../../IViewer.js'
import { type MaterialOptions } from '../materials/MaterialOptions.js'
import { type TreeNode } from '../tree/WorldTree.js'
import { CameraController } from './CameraController.js'

export interface SelectionExtensionOptions {
  selectionMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  hoverMaterialData?: RenderMaterial & DisplayStyle & MaterialOptions
  testMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
}

export const DefaultSelectionExtensionOptions: SelectionExtensionOptions = {
  selectionMaterialData: {
    id: MathUtils.generateUUID(),
    color: 0x047efb,
    emissive: 0x0,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 1,
    stencilOutlines: StencilOutlineType.NONE,
    pointSize: 4
  },
  testMaterialData: {
    id: MathUtils.generateUUID(),
    color: 0xff7377,
    emissive: 0x0,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 0,
    stencilOutlines: StencilOutlineType.NONE,
    pointSize: 4
  }
  // hoverMaterialData: {
  //   id: generateUUID(),
  //   color: 0xff7377,
  //   opacity: 1,
  //   roughness: 1,
  //   metalness: 0,
  //   vertexColors: false,
  //   lineWeight: 1,
  //   stencilOutlines: StencilOutlineType.OVERLAY,
  //   pointSize: 4
  // }
}

export class SelectionExtension extends Extension {
  public get inject() {
    return [CameraController]
  }

  protected selectedNodes: Array<TreeNode> = []
  protected selectionRvs: { [id: string]: NodeRenderView } = {}
  protected selectionMaterials: { [id: string]: Material } = {}
  protected testMaterialData: { [id: string]: Material } = {}
  protected hoverRv!: NodeRenderView | null
  protected hoverMaterial!: Material | null
  protected selectionMaterialData!: RenderMaterial & DisplayStyle & MaterialOptions
  protected hoverMaterialData!: RenderMaterial & DisplayStyle & MaterialOptions
  protected transparentSelectionMaterialData!: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected transparentHoverMaterialData!: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected hiddenSelectionMaterialData!: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected _enabled = true
  protected _options!: SelectionExtensionOptions

  protected colorChangedObjList: any[] = []

  public get enabled(): boolean {
    return this._enabled
  }

  public set enabled(value: boolean) {
    this._enabled = value
  }

  public get options(): SelectionExtensionOptions {
    return this._options
  }

  public set options(value: SelectionExtensionOptions) {
    this._options = value
    this.selectionMaterialData = Object.assign({}, this.options.selectionMaterialData)
    /** Transparent selection */
    this.transparentSelectionMaterialData = Object.assign(
      {},
      this.options.selectionMaterialData
    )
    this.transparentSelectionMaterialData.opacity = 1
    /** Hidden selection */
    this.hiddenSelectionMaterialData = Object.assign(
      {},
      this.options.selectionMaterialData
    )
    this.hiddenSelectionMaterialData.stencilOutlines = StencilOutlineType.OUTLINE_ONLY

    /** Opaque hover */
    this.hoverMaterialData = Object.assign({}, this.options.hoverMaterialData)
    /** Transparent hover */
    this.transparentHoverMaterialData = Object.assign(
      {},
      this.options.hoverMaterialData
    )
    this.transparentHoverMaterialData.opacity = 1
  }

  public constructor(viewer: IViewer, protected cameraProvider: CameraController) {
    super(viewer)
    this.viewer.on(ViewerEvent.ObjectClicked, this.onObjectClicked.bind(this))
    this.viewer.on(ViewerEvent.ObjectDoubleClicked, this.onObjectDoubleClick.bind(this))
    this.viewer
      .getRenderer()
      .input.on(InputEvent.PointerMove, this.onPointerMove.bind(this))
    this.options = DefaultSelectionExtensionOptions
  }

  public getSelectedObjects(): Array<Record<string, unknown>> {
    return this.selectedNodes.map((v) => v.model.raw)
  }
  public getSelectedNodes(): Array<TreeNode> {
    return this.selectedNodes
  }

  public selectObjects(ids: Array<string>, multiSelect = false): void {
    if (!this._enabled) return

    if (!multiSelect) {
      this.selectedNodes = []
    }

    for (let k = 0; k < ids.length; k++) {
      const foundNodes = this.viewer.getWorldTree().findId(ids[k])
      if (foundNodes) this.selectedNodes.push(...foundNodes)
    }

    this.applySelection()
  }

  /**TO DO: This is redundant */
  public unselectObjects(ids: Array<string>): void {
    if (!this._enabled) return

    const nodes = []
    for (let k = 0; k < ids.length; k++) {
      const foundNodes = this.viewer.getWorldTree().findId(ids[k])
      if (foundNodes) nodes.push(...foundNodes)
    }
    this.clearSelection(nodes)
  }

  public clearSelection(nodes?: Array<TreeNode>) {
    if (!nodes) {
      this.removeSelection()
      this.selectedNodes = []
      return
    }

    const rvs: Array<NodeRenderView> = []
    nodes.forEach((node: TreeNode) => {
      rvs.push(
        ...this.viewer.getWorldTree().getRenderTree().getRenderViewsForNode(node)
      )
    })
    this.removeSelection(rvs)

    this.selectedNodes = this.selectedNodes.filter(
      (node: TreeNode) => !nodes.includes(node)
    )
  }

  protected onObjectClicked(selection: SelectionEvent | null) {
    if (!this._enabled) return
    console.log(selection)

    if (!selection) {
      this.clearSelection()
      return
    }
    if (selection.multiple) {
      if (!this.selectedNodes.includes(selection.hits[0].node))
        this.selectedNodes.push(selection.hits[0].node)
    } else {
      this.selectedNodes = [selection.hits[0].node]
    }
    this.applySelection()
  }

  protected onObjectDoubleClick(selectionInfo: SelectionEvent | null) {
    if (!this._enabled) return

    if (!selectionInfo) {
      this.cameraProvider.setCameraView([], true)
      return
    }
    this.cameraProvider.setCameraView(
      [selectionInfo.hits[0].node.model.id as string],
      true
    )
  }

  protected onPointerMove(e: Vector2 & { event: Event }) {
    if (!this._enabled) return
    const camera = this.viewer.getRenderer().renderingCamera
    if (!camera) return

    if (!this.options.hoverMaterialData) return
    const result =
      (this.viewer
        .getRenderer()
        .intersections.intersect(
          this.viewer.getRenderer().scene,
          camera,
          e,
          [
            ObjectLayers.STREAM_CONTENT_MESH,
            ObjectLayers.STREAM_CONTENT_POINT,
            ObjectLayers.STREAM_CONTENT_LINE,
            ObjectLayers.STREAM_CONTENT_TEXT
          ],
          true,
          this.viewer.getRenderer().clippingVolume
        ) as ExtendedIntersection[]) || []

    /* TEMPORARY */
    let rv = null
    for (let k = 0; k < result.length; k++) {
      rv = this.viewer.getRenderer().renderViewFromIntersection(result[k])
      if (rv) break
    }

    this.applyHover(rv)
  }

  protected applySelection() {
    this.removeSelection()

    for (let k = 0; k < this.selectedNodes.length; k++) {
      const rvs = this.viewer
        .getWorldTree()
        .getRenderTree()
        .getRenderViewsForNode(this.selectedNodes[k])
      rvs.forEach((rv: NodeRenderView) => {
        if (!this.selectionRvs[rv.guid]) this.selectionRvs[rv.guid] = rv
        if (!this.selectionMaterials[rv.guid]) {
          this.selectionMaterials[rv.guid] = this.viewer
            .getRenderer()
            .getMaterial(rv) as Material
        }
      })
    }

    const rvs = Object.values(this.selectionRvs)
    const opaqueRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        this.selectionMaterials[value.guid].visible &&
        this.selectionMaterials[value.guid] &&
        !(
          this.selectionMaterials[value.guid].transparent &&
          this.selectionMaterials[value.guid].opacity < 1
        )
    )
    const transparentRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        this.selectionMaterials[value.guid].visible &&
        this.selectionMaterials[value.guid] &&
        this.selectionMaterials[value.guid].transparent &&
        this.selectionMaterials[value.guid].opacity < 1
    )
    const hiddenRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        this.selectionMaterials[value.guid].visible === false
    )

    this.viewer.getRenderer().setMaterial(opaqueRvs, this.selectionMaterialData)
    this.viewer
      .getRenderer()
      .setMaterial(transparentRvs, this.transparentSelectionMaterialData)
    this.viewer.getRenderer().setMaterial(hiddenRvs, this.hiddenSelectionMaterialData)
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.CLIPPING_PLANES)
  }

  protected removeSelection(rvs?: Array<NodeRenderView>) {
    this.removeHover()

    const materialMap: Record<string, { rvs: NodeRenderView[]; matName: string }> = {}
    rvs = rvs ? rvs : Object.values(this.selectionRvs)
    rvs.forEach((rv: NodeRenderView) => {
      const material = this.selectionMaterials[rv.guid]
      if (material) {
        if (!materialMap[material.uuid])
          materialMap[material.uuid] = { rvs: [], matName: material.constructor.name }
        materialMap[material.uuid].rvs.push(rv)
      }
    })

    for (const k in materialMap) {
      this.viewer
        .getRenderer()
        .setMaterial(
          materialMap[k].rvs,
          this.selectionMaterials[materialMap[k].rvs[0].guid]
        )
      materialMap[k].rvs.forEach((rv: NodeRenderView) => {
        delete this.selectionRvs[rv.guid]
        delete this.selectionMaterials[rv.guid]
      })
    }

    this.colorChangedObjList.forEach((item) => {
      this.transparentSelectionMaterialData.color = parseInt(
        item.color.replace('#', ''),
        16
      )
      if (item.alpha && !isNaN(item.alpha))
        this.transparentSelectionMaterialData.opacity =
          item.alpha > 0.01 ? item.alpha : 0.01
      this.viewer
        .getRenderer()
        .setMaterial(item.rvs, this.transparentSelectionMaterialData)
    })
  }

  protected applyHover(renderView: NodeRenderView | null) {
    this.removeHover()

    if (!renderView) return
    if (this.selectionRvs[renderView.guid]) {
      return
    }
    this.removeHover()

    this.hoverRv = renderView
    this.hoverMaterial = this.viewer.getRenderer().getMaterial(this.hoverRv) as Material
    this.viewer
      .getRenderer()
      .setMaterial(
        [renderView],
        Materials.isTransparent(this.hoverMaterial)
          ? this.transparentHoverMaterialData
          : this.hoverMaterialData
      )

    this.viewer.requestRender()
  }

  protected removeHover() {
    if (this.hoverRv && this.hoverMaterial)
      this.viewer.getRenderer().setMaterial([this.hoverRv], this.hoverMaterial)
    this.hoverRv = null
    this.hoverMaterial = null
    this.viewer.requestRender()
  }

  public setUserObjectColors(
    groups: { objectIds: string[]; color: string; alpha: number }[]
  ) {
    if (!groups || groups.length <= 0) {
      this.removeSelection()
      //   this.resetColor()
      this.colorChangedObjList = []
      return
    }
    const localGroups: {
      objectIds: string[]
      color: string
      alpha: number
      nodes: TreeNode[]
      rvs: NodeRenderView[]
    }[] = groups.map((g) => {
      return { ...g, nodes: [], rvs: [] }
    })
    for (const group of localGroups) {
      for (let k = 0; k < group.objectIds.length; k++) {
        const id = group.objectIds[k]
        // if (this.hideObjectList.indexOf(id) > -1) return
        const nodes = this.viewer.getWorldTree().findId(id)
        nodes?.forEach((node: TreeNode) => {
          const rvsNodes = this.viewer
            .getWorldTree()
            .getRenderTree()
            .getRenderViewNodesForNode(node)
            .map((rvNode) => rvNode.model.renderView)

          const _res = this.colorChangedObjList.find(
            (item) => item.objectId === group.objectIds[k]
          )

          if (!_res) {
            this.colorChangedObjList.push({
              rvs: rvsNodes,
              objectId: group.objectIds[k],
              color: group.color,
              alpha: group.alpha ?? 1
            })
          } else {
            this.colorChangedObjList = this.colorChangedObjList.map((item) => {
              if (item.objectId === group.objectIds[k]) {
                return {
                  rvs: rvsNodes,
                  objectId: group.objectIds[k],
                  color: group.color,
                  alpha: group.alpha ?? 1
                }
              } else {
                return item
              }
            })
          }

          rvsNodes.forEach((rv) => {
            if (!this.selectionMaterials[rv.guid])
              this.selectionMaterials[rv.guid] = this.viewer
                .getRenderer()
                .getMaterial(rv) as Material
          })

          this.transparentSelectionMaterialData.color = parseInt(
            group.color.replace('#', ''),
            16
          )
          if (group.alpha && !isNaN(group.alpha))
            this.transparentSelectionMaterialData.opacity =
              group.alpha > 0.01 ? group.alpha : 0.01
          this.viewer
            .getRenderer()
            .setMaterial(rvsNodes, this.transparentSelectionMaterialData)
          //   this.viewer.requestRender()
          this.viewer.requestRender(UpdateFlags.RENDER_RESET)
        })
      }
    }
  }

  public resetColor(objectids?: string[]) {
    if (objectids && objectids.length > 0) {
      const _list = this.colorChangedObjList.filter((item) => {
        if (objectids.indexOf(item.objectId) > -1) {
          return item
        }
      })
      _list.forEach((item) => {
        item.rvs.forEach((_item: any) => {
          this.viewer
            .getRenderer()
            .setMaterial([_item], this.selectionMaterials[_item.guid])
          this.viewer.requestRender()
        })
        const _index = this.colorChangedObjList.findIndex((_item) => {
          return item.objectId === _item.objectId
        })
        this.colorChangedObjList.splice(_index, 1)
      })
    } else {
      this.colorChangedObjList.forEach((item) => {
        item.rvs.forEach((_item: any) => {
          this.viewer
            .getRenderer()
            .setMaterial([_item], this.selectionMaterials[_item.guid])
          this.viewer.requestRender()
        })
      })
      this.colorChangedObjList = []
    }

    for (const key in this.selectionMaterials) {
      const element = this.selectionMaterials[key]
      if (element && element.opacity) element.opacity = 1
    }
  }

  public getChangedColorObj() {
    return this.colorChangedObjList
  }

  public clearChangedColorObj(objectids?: string[]) {
    if (objectids && objectids.length > 0) {
      this.colorChangedObjList.filter((item) => {
        if (objectids.indexOf(item.objectId) < 0) return item
      })
    } else {
      this.colorChangedObjList = []
    }
  }
}
