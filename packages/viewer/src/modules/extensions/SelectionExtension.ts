import { ExtendedIntersection } from '../objects/SpeckleRaycaster'
import { Extension } from './core-extensions/Extension'
import { ICameraProvider } from './core-extensions/Providers'
import { NodeRenderView } from '../tree/NodeRenderView'
import { Material } from 'three'
import { InputEvent } from '../input/Input'
import { generateUUID } from 'three/src/math/MathUtils.js'
import { IViewer, ObjectLayers, SelectionEvent, ViewerEvent } from '../../IViewer'
import Materials, {
  DisplayStyle,
  MaterialOptions,
  RenderMaterial
} from '../materials/Materials'
import { TreeNode, WorldTree } from '../tree/WorldTree'

export interface SelectionExtensionOptions {
  selectionMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  testMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  hideMaterialData?: RenderMaterial & DisplayStyle & MaterialOptions
  hoverMaterialData?: RenderMaterial & DisplayStyle & MaterialOptions
}

const DefaultSelectionExtensionOptions = {
  selectionMaterialData: {
    id: generateUUID(),
    color: 0x047efb,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 1,
    stencilOutlines: true,
    pointSize: 4
  },
  testMaterialData: {
    id: generateUUID(),
    color: 0x00ff00,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 1,
    stencilOutlines: true,
    pointSize: 4
  },
  hideMaterialData: {
    id: generateUUID(),
    color: 0xffffff,
    opacity: 0,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 0,
    stencilOutlines: false,
    pointSize: 0
  }
  // hoverMaterialData: {
  //   id: generateUUID(),
  //   color: 0xff7377,
  //   opacity: 1,
  //   roughness: 1,
  //   metalness: 0,
  //   vertexColors: false,
  //   lineWeight: 1,
  //   stencilOutlines: true,
  //   pointSize: 4
  // }
}

export class SelectionExtension extends Extension {
  public get inject() {
    return [ICameraProvider.Symbol]
  }
  public WTI: WorldTree
  protected selectedNodes: Array<TreeNode> = []
  protected selectionRvs: { [id: string]: NodeRenderView } = {}
  protected selectionMaterials: { [id: string]: Material } = {}
  protected options: SelectionExtensionOptions
  protected hoverRv: NodeRenderView
  protected hoverMaterial: Material
  protected selectionMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected testMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected hideMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected hoverMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected transparentSelectionMaterialData: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected transparentHoverMaterialData: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected _enabled = true

  protected colorChangedObjList = []

  public hideObjectList: string[] = []

  public applyChangeColorObject() {
    const _list = this.getChangedColorObj().map((item) => {
      return {
        objectIds: [item.objectId],
        color: item.color,
        alpha: item.alpha
      }
    })
    this.setUserObjectColors(_list)
  }

  public getFilterRvs() {
    let list: any[] = []
    this.hideObjectList.forEach((item) => {
      const nodes = this.WTI.findId(item)
      nodes.forEach((node: TreeNode) => {
        const rvsNodes = this.WTI.getRenderTree()
          .getRenderViewNodesForNode(node, node)
          .map((rvNode) => rvNode.model.renderView)
        list = [...list, ...rvsNodes]
      })
    })
    return list
  }

  public get enabled() {
    return this._enabled
  }

  public set enabled(value: boolean) {
    this._enabled = value
  }

  public constructor(viewer: IViewer, protected cameraProvider: ICameraProvider) {
    super(viewer)
    this.viewer.on(ViewerEvent.ObjectClicked, this.onObjectClicked.bind(this))
    this.viewer.on(ViewerEvent.ObjectDoubleClicked, this.onObjectDoubleClick.bind(this))
    this.viewer
      .getRenderer()
      .input.on(InputEvent.PointerMove, this.onPointerMove.bind(this))
    this.setOptions(DefaultSelectionExtensionOptions)
    this.WTI = this.viewer.getWorldTree()
  }

  public setOptions(options: SelectionExtensionOptions) {
    this.options = options
    this.selectionMaterialData = Object.assign({}, this.options.selectionMaterialData)
    this.testMaterialData = Object.assign({}, this.options.testMaterialData)
    this.hideMaterialData = Object.assign({}, this.options.hideMaterialData)
    this.hoverMaterialData = Object.assign({}, this.options.hoverMaterialData)
    this.transparentSelectionMaterialData = Object.assign(
      {},
      this.options.selectionMaterialData
    )
    this.transparentSelectionMaterialData.opacity = 0.5
    this.transparentHoverMaterialData = Object.assign(
      {},
      this.options.hoverMaterialData
    )
    this.transparentHoverMaterialData.opacity = 0.5
  }

  public getSelectedObjects() {
    return this.selectedNodes.map((v) => v.model.raw)
  }

  public selectObjects(ids: Array<string>, multiSelect = false) {
    if (!multiSelect) {
      this.selectedNodes = []
    }

    for (let k = 0; k < ids.length; k++) {
      this.selectedNodes.push(...this.viewer.getWorldTree().findId(ids[k]))
    }

    this.applySelection()
  }

  public clearSelection() {
    this.removeSelection()
    this.selectedNodes = []
  }

  protected onObjectClicked(selection: SelectionEvent) {
    if (selection?.event?.button === 1 || selection?.event?.button === 2) return
    if (!this._enabled) return
    if (!selection) {
      this.removeSelection()
      return
    }
    if (selection.multiple) {
      this.selectedNodes.push(selection.hits[0].node)
    } else {
      this.selectedNodes = [selection.hits[0].node]
    }
    this.applySelection()
  }

  protected onObjectDoubleClick(selectionInfo: SelectionEvent) {
    if (!this._enabled) return

    if (!selectionInfo) {
      this.cameraProvider.setCameraView([], true)
      return
    }
    this.cameraProvider.setCameraView(
      [selectionInfo.hits[0].node.model.raw.id as string],
      true
    )
  }

  protected onPointerMove(e) {
    if (!this._enabled) return

    if (!this.options.hoverMaterialData) return
    const result =
      (this.viewer
        .getRenderer()
        .intersections.intersect(
          this.viewer.getRenderer().scene,
          this.viewer.getRenderer().renderingCamera,
          e,
          true,
          this.viewer.getRenderer().clippingVolume,
          [
            ObjectLayers.STREAM_CONTENT_MESH,
            ObjectLayers.STREAM_CONTENT_POINT,
            ObjectLayers.STREAM_CONTENT_LINE,
            ObjectLayers.STREAM_CONTENT_TEXT
          ]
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
        .getRenderViewsForNode(this.selectedNodes[k], this.selectedNodes[k])
      rvs.forEach((rv: NodeRenderView) => {
        if (!this.selectionRvs[rv.guid]) this.selectionRvs[rv.guid] = rv
        if (!this.selectionMaterials[rv.guid])
          this.selectionMaterials[rv.guid] = this.viewer.getRenderer().getMaterial(rv)
      })
    }

    const filterRvs = this.getFilterRvs()
    const rvs = Object.values(this.selectionRvs)
    const opaqueRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        !(
          this.selectionMaterials[value.guid].transparent &&
          this.selectionMaterials[value.guid].opacity < 1
        ) &&
        !filterRvs.find((item) => item.guid === value.guid)
    )
    const transparentRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        this.selectionMaterials[value.guid].transparent &&
        this.selectionMaterials[value.guid].opacity < 1
    )
    this.viewer.getRenderer().setMaterial(opaqueRvs, this.selectionMaterialData)
    this.viewer
      .getRenderer()
      .setMaterial(transparentRvs, this.transparentSelectionMaterialData)
    this.viewer.requestRender()

    console.log(this.selectionMaterials)
  }

  protected removeSelection() {
    this.removeHover()

    const filterRvs = this.getFilterRvs()
    for (const k in this.selectionRvs) {
      const _filter = filterRvs.find((item) => {
        return item.guid === this.selectionRvs[k].guid
      })
      if (!_filter) {
        this.viewer
          .getRenderer()
          .setMaterial([this.selectionRvs[k]], this.selectionMaterials[k])
      }
    }

    this.colorChangedObjList.forEach((item) => {
      const _index = this.hideObjectList.indexOf(item.objectId)
      if (_index < 0) {
        this.testMaterialData.color = parseInt(item.color.replace('#', ''), 16)
        this.testMaterialData.opacity = item.alpha ?? 1
        this.viewer.getRenderer().setMaterial(item.rvs, this.testMaterialData)
      }
    })

    this.viewer.requestRender()
    this.selectionRvs = {}
    // this.selectionMaterials = {}
    console.log(this.selectionMaterials)
  }

  protected applyHover(renderView: NodeRenderView) {
    this.removeHover()

    if (!renderView) return
    if (this.selectionRvs[renderView.guid]) {
      return
    }
    this.removeHover()

    this.hoverRv = renderView
    this.hoverMaterial = this.viewer.getRenderer().getMaterial(this.hoverRv)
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
    if (this.hoverRv)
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
      this.resetColor()
      this.colorChangedObjList = []
      return
    }

    console.log(groups)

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
        const nodes = this.WTI.findId(group.objectIds[k])
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.WTI.getRenderTree()
            .getRenderViewNodesForNode(node, node)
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
                .getMaterial(rv)
          })

          this.testMaterialData.color = parseInt(group.color.replace('#', ''), 16)
          this.testMaterialData.opacity = group.alpha ?? 1
          this.viewer.getRenderer().setMaterial(rvsNodes, this.testMaterialData)
          this.viewer.requestRender()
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
        item.rvs.forEach((_item) => {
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
        item.rvs.forEach((_item) => {
          this.viewer
            .getRenderer()
            .setMaterial([_item], this.selectionMaterials[_item.guid])
          this.viewer.requestRender()
        })
      })
      this.colorChangedObjList = []
    }
  }

  public getChangedColorObj() {
    return this.colorChangedObjList
  }

  public clearChangedColorObj() {
    this.colorChangedObjList = []
  }

  public hideObjects(ids: string[]) {
    this.hideObjectList = Array.from(new Set([...this.hideObjectList, ...ids]))
    let list: any[] = []
    ids.forEach((item) => {
      const nodes = this.WTI.findId(item)
      console.log(nodes)
      if (!nodes || nodes.length <= 0) return
      nodes.forEach((node: TreeNode) => {
        const rvsNodes = this.WTI.getRenderTree()
          .getRenderViewNodesForNode(node, node)
          .map((rvNode) => rvNode.model.renderView)
        list = [...list, ...rvsNodes]
      })
    })

    list.forEach((item) => {
      if (!this.selectionMaterials[item.guid]) {
        this.selectionMaterials[item.guid] = this.viewer.getRenderer().getMaterial(item)
      }

      this.viewer.getRenderer().setMaterial([item], this.hideMaterialData)
    })
    this.selectionRvs = {}
    this.viewer.requestRender()
  }

  public showObject(ids?: string[]) {
    if (ids && ids?.length > 0) {
      let list: any[] = []
      ids.forEach((item) => {
        const nodes = this.WTI.findId(item)
        if (!nodes || nodes.length <= 0) return
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.WTI.getRenderTree()
            .getRenderViewNodesForNode(node, node)
            .map((rvNode) => rvNode.model.renderView)
          list = [...list, ...rvsNodes]
        })
        const _index = this.hideObjectList.indexOf(item)
        if (_index >= 0) {
          this.hideObjectList.splice(_index, 1)
        }
      })
      list.forEach((_item) => {
        this.viewer
          .getRenderer()
          .setMaterial([_item], this.selectionMaterials[_item.guid])
        this.viewer.requestRender()
      })
    } else {
      let list: any[] = []
      this.hideObjectList.forEach((item) => {
        const nodes = this.WTI.findId(item)
        if (!nodes || nodes.length <= 0) return
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.WTI.getRenderTree()
            .getRenderViewNodesForNode(node, node)
            .map((rvNode) => rvNode.model.renderView)
          list = [...list, ...rvsNodes]
        })
      })
      list.forEach((_item) => {
        this.viewer
          .getRenderer()
          .setMaterial([_item], this.selectionMaterials[_item.guid])
        this.viewer.requestRender()
      })
      this.hideObjectList = []
    }
  }

  public changeOpacity(groups: { objectIds: string[]; alpha: number }[]) {
    if (!groups || groups.length <= 0) {
      this.removeSelection()
      this.resetColor()
      this.colorChangedObjList = []
      return
    }

    const localGroups: {
      objectIds: string[]
      alpha: number
      nodes: TreeNode[]
      rvs: NodeRenderView[]
    }[] = groups.map((g) => {
      return { ...g, nodes: [], rvs: [] }
    })

    for (const group of localGroups) {
      for (let k = 0; k < group.objectIds.length; k++) {
        const nodes = this.WTI.findId(group.objectIds[k])
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.WTI.getRenderTree()
            .getRenderViewNodesForNode(node, node)
            .map((rvNode) => rvNode.model.renderView)

          rvsNodes.forEach((rv) => {
            const _material = this.viewer.getRenderer().getMaterial(rv)
            this.testMaterialData.opacity = group.alpha ?? 1
            // this.testMaterialData.color = parseInt(
            //   (_material as any).color.getHexString(),
            //   16
            // )
            this.viewer.getRenderer().setMaterial([rv], this.testMaterialData)
            this.viewer.requestRender()
            if (!this.selectionMaterials[rv.guid])
              this.selectionMaterials[rv.guid] = _material
          })
        })
      }
    }
  }

  public deepClone(obj) {
    const objClone = Array.isArray(obj) ? [] : {}
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (obj[key] && typeof obj[key] === 'object') {
          objClone[key] = this.deepClone(obj[key])
        } else {
          objClone[key] = obj[key]
        }
      }
    }
    return objClone
  }
}
