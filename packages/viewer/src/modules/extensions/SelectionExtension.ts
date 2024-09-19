import { ExtendedIntersection } from '../objects/SpeckleRaycaster'
import { Extension } from './core-extensions/Extension'
import { ICameraProvider } from './core-extensions/Providers'
import { NodeRenderView } from '../tree/NodeRenderView'
import { Material } from 'three'
import { InputEvent } from '../input/Input'
import { MathUtils, Vector3, BoxGeometry, MeshBasicMaterial, Mesh } from 'three'
import { IViewer, ObjectLayers, SelectionEvent, ViewerEvent } from '../../IViewer'

import {
  CSS3DRenderer,
  CSS3DSprite,
  CSS3DObject
} from 'three/examples/jsm/renderers/CSS3DRenderer.js'

import Materials, {
  DisplayStyle,
  MaterialOptions,
  RenderMaterial
} from '../materials/Materials'
import { TreeNode } from '../tree/WorldTree'
import { SpeckleType } from '../loaders/GeometryConverter'
export interface SelectionExtensionOptions {
  selectionMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  testMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  hideMaterialData?: RenderMaterial & DisplayStyle & MaterialOptions
  hoverMaterialData?: RenderMaterial & DisplayStyle & MaterialOptions
}

const DefaultSelectionExtensionOptions = {
  selectionMaterialData: {
    id: MathUtils.generateUUID(),
    color: 0x047efb,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 0,
    stencilOutlines: false,
    pointSize: 4
  },
  testMaterialData: {
    id: MathUtils.generateUUID(),
    color: 0x00ff00,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false,
    lineWeight: 0,
    stencilOutlines: false,
    pointSize: 4
  },
  hideMaterialData: {
    id: MathUtils.generateUUID(),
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
  //   id: MathUtils.generateUUID(),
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
  protected selectedNodes: Array<TreeNode> = []
  protected selectionRvs: { [id: string]: NodeRenderView } = {}
  protected selectionMaterials: { [id: string]: Material } = {}
  protected options: SelectionExtensionOptions
  protected hoverRv: NodeRenderView
  protected hoverMaterial: Material
  protected selectionMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected hoverMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected testMaterialData: RenderMaterial & DisplayStyle & MaterialOptions
  protected transparentSelectionMaterialData: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected transparentHoverMaterialData: RenderMaterial &
    DisplayStyle &
    MaterialOptions
  protected _enabled = true

  protected colorChangedObjList = []

  public hideObjectList: string[] = []

  public selectObjColor: any
  public selectGroup: TreeNode[] = []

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

    // this.createCss3dSpritrBody()
    // this.createTag()
  }

  public setOptions(options: SelectionExtensionOptions) {
    this.options = options
    this.selectionMaterialData = Object.assign({}, this.options.selectionMaterialData)
    this.hoverMaterialData = Object.assign({}, this.options.hoverMaterialData)
    this.testMaterialData = Object.assign({}, this.options.testMaterialData)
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
    if (!this._enabled) return

    if (!multiSelect) {
      this.selectedNodes = []
    }

    for (let k = 0; k < ids.length; k++) {
      this.selectedNodes.push(...this.viewer.getWorldTree().findId(ids[k]))
    }

    console.log(ids, 'idsidsids')

    this.applySelection()
  }

  public unselectObjects(ids: Array<string>) {
    if (!this._enabled) return

    const nodes = []
    for (let k = 0; k < ids.length; k++) {
      nodes.push(...this.viewer.getWorldTree().findId(ids[k]))
    }
    this.clearSelection(nodes)
  }

  public clearSelection(nodes?: Array<TreeNode>) {
    if (!nodes) {
      this.removeSelection()
      this.selectedNodes = []
      return
    }

    const rvs = []
    nodes.forEach((node: TreeNode) => {
      rvs.push(
        ...this.viewer.getWorldTree().getRenderTree().getRenderViewsForNode(node, node)
      )
    })
    this.removeSelection(rvs)

    this.selectedNodes = this.selectedNodes.filter(
      (node: TreeNode) => !nodes.includes(node)
    )
  }

  protected onObjectClicked(selection: SelectionEvent) {
    if (!this._enabled) return
    if (selection?.event?.button === 1 || selection?.event?.button === 2) return

    if (!selection) {
      this.removeSelection()
      return
    }

    let selectNode = selection.hits[0].node
    const hideNodes = this.getNodesByIds(this.hideObjectList)

    const _res = hideNodes.find((item) => {
      return item.model.id === selectNode?.model?.id
    })

    if (_res)
      selectNode = selection.hits.find((item) => {
        return item.node.model.id !== selection.hits[0].node.model.id
      })?.node
    if (!selectNode) {
      this.selectedNodes = []
      this.selectGroup = []
      return
    }
    if (selection.multiple) {
      this.selectedNodes.push(selectNode)
      this.selectGroup.push(selectNode)
    } else {
      this.selectedNodes = [selectNode]
      this.selectGroup = [selectNode]
    }

    //修改父子节点关联逻辑  单次pick 返回 符合条件的合集
    // if (!selection.multiple && selectNode.hasChildren()) {
    //   const nodes = []
    //   selectNode.walk((snodes: TreeNode) => {
    //     if (snodes.model.renderView?.speckleType === SpeckleType.Mesh) {
    //       const rv: NodeRenderView = snodes.model.renderView
    //       if (rv && rv.aabb) {
    //         const moves = rv.aabb.clone()
    //         if (rv.movePosition) {
    //           moves.min.add(rv.movePosition)
    //           moves.max.add(rv.movePosition)
    //           if (moves.distanceToPoint(selection.hits[0].point) < 0.1) {
    //             nodes.push(snodes)
    //           }
    //         } else {
    //           if (moves.distanceToPoint(selection.hits[0].point) < 0.1) {
    //             nodes.push(snodes)
    //           }
    //         }
    //       }
    //     }
    //     return true
    //   })
    //   console.log('meshNodes:')
    //   console.log(nodes)
    //   if (nodes.length === 0) {
    //     this.selectedNodes = [selectNode.children[0]]
    //   } else {
    //     this.selectedNodes = nodes
    //   }
    // }
    //单次逻辑 单node 单选逻辑
    if (!selection.multiple && selectNode.hasChildren()) {
      let nerNode: TreeNode = null
      let closestDistance = Infinity
      selectNode.walk((snodes: TreeNode) => {
        if (snodes.model.renderView?.speckleType === SpeckleType.Mesh) {
          const rv: NodeRenderView = snodes.model.renderView
          if (
            rv &&
            rv.aabb &&
            rv.aabb.clone().distanceToPoint(selection.hits[0].point) < 0.1
          ) {
            const moves = rv.aabb.clone()
            let center = moves.getCenter(new Vector3())
            if (rv.movePosition) {
              moves.min.add(rv.movePosition)
              moves.max.add(rv.movePosition)
              center = moves.getCenter(new Vector3())
            }
            const distance = center.distanceTo(selection.hits[0].point)
            if (distance < closestDistance) {
              closestDistance = distance
              nerNode = snodes
            }
          }
        }
        return true
      })
      if (!nerNode) {
        this.selectedNodes = [selectNode.children[0]]
      } else {
        this.selectedNodes = [nerNode]
      }
    }

    const rvsNodes = this.viewer
      .getWorldTree()
      .getRenderTree()
      .getRenderViewNodesForNode(this.selectedNodes[0], this.selectedNodes[0])
      .map((rvNode) => rvNode.model.renderView)
    const _material = this.viewer.getRenderer().getMaterial(rvsNodes[0])

    this.selectObjColor = {
      color: this.rgbFromFractionToHex((_material as any).color),
      opacity: _material.opacity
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
      [selectionInfo.hits[0].node.model.id as string],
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

  public applySelection() {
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

    const rvs = Object.values(this.selectionRvs)
    const opaqueRvs = rvs.filter(
      (value) =>
        this.selectionMaterials[value.guid] &&
        !(
          this.selectionMaterials[value.guid].transparent &&
          this.selectionMaterials[value.guid].opacity < 1
        )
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
  }

  public removeSelection(rvs?: Array<NodeRenderView>) {
    this.removeHover()

    rvs = rvs ? rvs : Object.values(this.selectionRvs)
    rvs.forEach((rv: NodeRenderView) => {
      if (this.selectionRvs[rv.guid]) {
        this.viewer.getRenderer().setMaterial([rv], this.selectionMaterials[rv.guid])
        delete this.selectionRvs[rv.guid]
        // delete this.selectionMaterials[rv.guid]
      }
    })

    this.colorChangedObjList.forEach((item) => {
      this.testMaterialData.color = parseInt(item.color.replace('#', ''), 16)
      if (item.alpha && !isNaN(item.alpha))
        this.testMaterialData.opacity = item.alpha > 0.01 ? item.alpha : 0.01
      this.viewer.getRenderer().setMaterial(item.rvs, this.testMaterialData)
    })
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
        if (this.hideObjectList.indexOf(id) > -1) return
        const nodes = this.viewer.getWorldTree().findId(id)
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.viewer
            .getWorldTree()
            .getRenderTree()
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
          if (group.alpha && !isNaN(group.alpha))
            this.testMaterialData.opacity = group.alpha > 0.01 ? group.alpha : 0.01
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

    for (const key in this.selectionMaterials) {
      const element = this.selectionMaterials[key]
      element.opacity = 1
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

  public hideObjects(ids: string[]) {
    this.hideObjectList = Array.from(new Set([...this.hideObjectList, ...ids]))

    this.viewer.getWorldTree().findId(this.hideObjectList[0])
  }

  public showObjects(ids: string[]) {
    ids.forEach((item) => {
      const _index = this.hideObjectList.indexOf(item)
      if (_index >= 0) {
        this.hideObjectList.splice(_index, 1)
      }
    })
  }

  public getHideObjectList() {
    return this.hideObjectList
  }

  public resetHideObjectList() {
    this.hideObjectList = []
  }

  public getNodesByIds(ids: string[]) {
    let nodes = []

    function traverse(obj) {
      if (obj.children && obj.children.length > 0) {
        nodes = [...nodes, ...obj.children]
        obj.children.forEach((item) => traverse(item))
      }
    }

    let _list = []
    ids.forEach((item) => {
      const node = this.viewer.getWorldTree().findId(item)
      _list = [..._list, ...node]

      node.forEach((item) => traverse(item))
      _list = [..._list, ...nodes]
    })

    return _list
  }

  public changeOpacity(ids: string[], alpha: number) {
    ids.forEach((id) => {
      const nodes = this.viewer.getWorldTree().findId(id)
      nodes.forEach((node) => {
        const rvsNodes = this.viewer
          .getWorldTree()
          .getRenderTree()
          .getRenderViewNodesForNode(node, node)
          .map((rvNode) => rvNode.model.renderView)
        rvsNodes.forEach((rv) => {
          const _material = this.selectionMaterials[rv.guid]
          const color = this.rgbFromFractionToHex((_material as any).color)
          this.testMaterialData.color = parseInt(color.replace('#', ''), 16)
          _material.transparent = true
          this.testMaterialData.opacity = alpha
          this.viewer.getRenderer().setMaterial(rvsNodes, this.testMaterialData)
          this.viewer.requestRender()

          const _res = this.colorChangedObjList.find((item) => item.objectId === id)
          if (!_res) {
            this.colorChangedObjList.push({
              rvs: rvsNodes,
              objectId: id,
              color,
              alpha
            })
          } else {
            this.colorChangedObjList = this.colorChangedObjList.map((item) => {
              if (item.objectId === id) {
                return {
                  rvs: rvsNodes,
                  objectId: id,
                  color,
                  alpha
                }
              } else {
                return item
              }
            })
          }
        })
      })
    })
  }

  public rgbFromFractionToHex(color) {
    const r = Math.floor(color.r * 255)
    const g = Math.floor(color.g * 255)
    const b = Math.floor(color.b * 255)

    const hexR = r.toString(16).padStart(2, '0')
    const hexG = g.toString(16).padStart(2, '0')
    const hexB = b.toString(16).padStart(2, '0')

    return `#${hexR}${hexG}${hexB}`
  }

  public getMaxObjectColor() {
    const allNodes = this.selectedNodes
    allNodes.forEach((item) => {
      const rvsNodes = this.viewer
        .getWorldTree()
        .getRenderTree()
        .getRenderViewNodesForNode(item, item)
        .map((rvNode) => rvNode.model.renderView)
      console.log(rvsNodes)
    })
  }

  public createCss3dSpritrBody = () => {
    const labelRenderer3D = new CSS3DRenderer()
    labelRenderer3D.setSize(window.innerWidth, window.innerHeight)
    labelRenderer3D.domElement.style.position = 'absolute'
    // 相对标签原位置位置偏移大小
    labelRenderer3D.domElement.style.top = '0px'
    labelRenderer3D.domElement.style.left = '0px'
    // //设置.pointerEvents=none，以免模型标签HTML元素遮挡鼠标选择场景模型
    labelRenderer3D.domElement.style.pointerEvents = 'none'
    document.body.appendChild(labelRenderer3D.domElement)
    labelRenderer3D.domElement.id = '3dSprite'
  }

  public createTag = () => {
    const geometry = new BoxGeometry(10, 10, 1)
    const material = new MeshBasicMaterial({ color: 0x00ff00 })
    const cube = new Mesh(geometry, material)
    this.viewer.getRenderer().scene.add(cube)
    cube.layers.set(ObjectLayers.PROPS)

    const div = document.createElement('div')
    // div.innerHTML = `<div style="width: 20px;height: 20px;background-color: red;">1111111111111111</div>`
    div.innerHTML = `<h1>然然我真的好喜欢你啊！</h1>`
    const sprite = new CSS3DSprite(div)
    sprite.layers.set(ObjectLayers.PROPS)
    // this.viewer.getRenderer().scene.add(sprite)
    // cube.add(sprite)
    this.viewer.getRenderer().scene.add(sprite)

    this.viewer.requestRender()
  }
}
