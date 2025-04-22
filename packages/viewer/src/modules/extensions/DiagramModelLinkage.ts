/*
 * @description :图模联动
 * @author : Chi11ax
 * @date : 2024-12-11 15:59:14
 * @lastTime : 2025-04-18 10:15:30
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/DiagramModelLinkage.ts
 */
import {
  Group,
  Box3,
  BufferGeometry,
  MeshStandardMaterial,
  Mesh,
  Box3Helper,
  LineBasicMaterial,
  PlaneGeometry,
  Vector3,
  Plane,
  BufferAttribute,
  Raycaster,
  DoubleSide,
  SphereGeometry,
  CircleGeometry,
  MeshBasicMaterial,
  Vector2,
  TextureLoader
} from 'three'
import SpeckleBasicMaterial from '../materials/SpeckleBasicMaterial.js'
import SpeckleRenderer from '../SpeckleRenderer.js'
import { ExtendedIntersection } from '../objects/SpeckleRaycaster.js'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js'
import { IViewer, ObjectLayers } from '../../IViewer.js'
import { Extension } from './Extension.js'
// import { CameraControllerEvent, ICameraProvider } from './core-extensions/Providers.js'
import { CameraEvent } from '../objects/SpeckleCamera.js'
import { CameraController } from './CameraController.js'

import { InputEvent } from '../input/Input.js'
export type ClipDirection = 'front' | 'back' | 'top' | 'bottom' | 'right' | 'left'

export enum DiagramModelEvent {
  DragStart = 'section-box-drag-start',
  DragEnd = 'section-box-drag-end',
  Updated = 'section-box-changed'
}

const DefaultMeasurementPointGizmoStyle = {
  fixedSize: true,
  dashedLine: false,
  discColor: 0x047efb,
  discOpacity: 1,
  lineColor: 0x047efb,
  lineOpacity: 1,
  pointColor: 0x047efb,
  pointOpacity: 1,
  textColor: 0xffffff,
  textOpacity: 1,
  textPixelHeight: 17,
  pointPixelHeight: 5
}
export interface MeasurementPointGizmoStyle {
  fixedSize?: number | boolean
  dashedLine?: boolean
  discColor?: number
  discOpacity?: number
  lineColor?: number
  lineOpacity?: number
  pointColor?: number
  pointOpacity?: number
  textColor?: number
  textOpacity?: number
  textPixelHeight?: number
  pointPixelHeight?: number
}

export class DiagramModelLinkage extends Extension {
  public get inject() {
    return [CameraController]
  }

  //   public get provide(): string {
  //     return ISectionProvider.Symbol
  //   }

  private _style: MeasurementPointGizmoStyle = Object.assign(
    {},
    DefaultMeasurementPointGizmoStyle
  )

  protected dragging = false
  protected display: Group
  protected boxGeometry: BufferGeometry
  protected boxMaterial: MeshStandardMaterial
  protected boxMesh: Mesh
  protected boxMeshHelper: Box3Helper
  protected boxMeshHelperMaterial: LineBasicMaterial
  protected plane: PlaneGeometry
  protected hoverPlane: Mesh
  protected sphere: Mesh

  protected sidesSimple: { [id: string]: { verts: number[]; axis: string } }
  protected currentRange: number[]
  protected planes: Plane[]
  protected selectPlane: Plane
  protected selectPlaneObject: Mesh

  protected prevPosition: Vector3
  protected attachedToBox: boolean

  protected controls: TransformControls
  protected allowSelection: boolean

  protected raycaster: Raycaster
  protected renderer: SpeckleRenderer

  public selectPointEnable: boolean
  public clipDirection: ClipDirection
  public selectPoint: Mesh
  public point1: Mesh
  public point2: Mesh
  public step: number
  public beforeCentre: Vector3
  public recordPointV3: any
  public recordTransfrom
  public mapPlane: Mesh

  public _enabled = false
  public get enabled() {
    return this._enabled
  }

  public set enabled(value: boolean) {
    this._enabled = value
    // this.viewer.enableSelection(!value)
    this.display.visible = value
    this.viewer.getRenderer().renderer.localClippingEnabled = value
    this.emit(DiagramModelEvent.Updated, this.planes)
    this.viewer.requestRender()
  }

  constructor(viewer: IViewer, protected cameraProvider: CameraController) {
    super(viewer)
    console.log(cameraProvider, 'DiagramModelLinkage')

    this.viewer = viewer
    this.renderer = viewer.getRenderer()

    this.viewer.getRenderer().renderer.localClippingEnabled = true

    this.step = 0

    this.dragging = false
    this.display = new Group()
    this.display.name = 'SectionBox'
    this.display.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.display)
    this.beforeCentre = new Vector3()
    // box
    this.boxGeometry = this._generateSimpleCube(0.1, 0.1, 0.1)
    this.boxMaterial = new MeshStandardMaterial({
      color: 0x00ffff,
      opacity: 0,
      wireframe: false,
      side: DoubleSide
    })
    this.boxMesh = new Mesh(this.boxGeometry, this.boxMaterial)
    this.boxMesh.visible = false
    this.boxMesh.layers.set(ObjectLayers.PROPS)

    this.display.add(this.boxMesh)

    this.boxMeshHelper = new Box3Helper(this.boxGeometry.boundingBox)
    this.boxMeshHelper.material = new LineBasicMaterial({
      color: 0x0a66ff,
      opacity: 0.4
    })

    this.boxMeshHelper.layers.set(ObjectLayers.PROPS)
    this.boxMeshHelper.visible = false
    this.display.add(this.boxMeshHelper)

    // we're attaching the gizmo mover to this sphere in the box centre
    const sphere = new SphereGeometry(0.01, 10, 10)
    this.sphere = new Mesh(sphere, new MeshStandardMaterial({ color: 0x00ffff }))
    this.sphere.layers.set(ObjectLayers.PROPS)
    this.sphere.visible = false
    this.display.add(this.sphere)

    // plane
    this.plane = new PlaneGeometry(1, 1)
    this.hoverPlane = new Mesh(
      this.plane,
      new MeshStandardMaterial({
        transparent: true,
        side: DoubleSide,
        opacity: 0.1,
        color: 0x0a66ff
      })
    )
    // this.hoverPlane.visible = false
    this.hoverPlane.layers.set(ObjectLayers.PROPS)
    this.display.add(this.hoverPlane)

    this.raycaster = new Raycaster()
    this.raycaster.layers.set(ObjectLayers.PROPS)

    this.sidesSimple = {
      '256': { verts: [1, 2, 5, 6], axis: 'x' },
      '152': { verts: [1, 2, 5, 6], axis: 'x' },
      '407': { verts: [0, 3, 4, 7], axis: 'x' },
      '703': { verts: [0, 3, 4, 7], axis: 'x' },
      '327': { verts: [2, 3, 6, 7], axis: 'y' },
      '726': { verts: [2, 3, 6, 7], axis: 'y' },
      '450': { verts: [0, 1, 4, 5], axis: 'y' },
      '051': { verts: [0, 1, 4, 5], axis: 'y' },
      '312': { verts: [0, 1, 3, 2], axis: 'z' },
      '013': { verts: [0, 1, 3, 2], axis: 'z' },
      '546': { verts: [4, 5, 7, 6], axis: 'z' },
      '647': { verts: [4, 5, 7, 6], axis: 'z' }
    }

    this._generateOrUpdatePlanes()
    this.currentRange = null
    this.prevPosition = null
    this.attachedToBox = true

    this._setupControls()
    this._attachControlsToBox()

    this.cameraProvider.on(CameraEvent.ProjectionChanged, () => {
      this._setupControls()
      this._attachControlsToBox()
    })
    this.cameraProvider.on(CameraEvent.FrameUpdate, (data: boolean) => {
      this.allowSelection = !data
    })
    this.enabled = false
    this.selectPointEnable = false

    this.viewer
      .getRenderer()
      .input.on(InputEvent.PointerMove, this._mouseMove.bind(this))

    this.viewer.getRenderer().input.on(InputEvent.Click, this._mouseClick.bind(this))

    //TODO:debug坐标转换关系
    // this.recordTransfrom = {
    //   scale: 0.0010545771473212812,
    //   theta: 1.2712419320197341,
    //   offsetX: 16.09395189489551,
    //   offsetY: 12.388382838353282,
    //   midpoint: {
    //     x: -17.122336905358015,
    //     y: 4.444119998445624
    //   },
    //   clipDirection: 'top',
    //   verticalNumber: -0.038682058453559875
    // }
    this.recordTransfrom = {
      scale: 0.021955803823312227,
      theta: 0.10067359829930211,
      offsetX: 12.499059921852252,
      offsetY: 12.059140858336473,
      midpoint: {
        x: 2.687734202284632,
        y: 1.7593319278729056
      },
      clipDirection: 'top',
      verticalNumber: 15.849999972379216
    }
  }

  private _setupControls() {
    this.controls?.dispose()
    this.controls?.detach()
    this.controls = new TransformControls(
      this.viewer.getRenderer().renderingCamera,
      this.viewer.getRenderer().renderer.domElement
    )
    for (let k = 0; k < this.controls?.children.length; k++) {
      this.controls?.children[k].traverse((obj) => {
        obj.layers.set(ObjectLayers.PROPS)
      })
    }
    this.controls?.getRaycaster().layers.set(ObjectLayers.PROPS)
    this.controls?.setSize(0.75)
    this.display.add(this.controls)
    this.setDirection('top')

    this.controls?.addEventListener('change', this._draggingChangeHandler.bind(this))
    this.controls?.addEventListener('dragging-changed', (event) => {
      if (!this.display.visible) return
      const val = !!event.value
      if (val) {
        this.emit(DiagramModelEvent.DragStart)
        this.dragging = val
        this.cameraProvider.enabled = !val
      } else {
        this.emit(DiagramModelEvent.DragEnd)
        setTimeout(() => {
          this.dragging = val
          this.cameraProvider.enabled = !val
        }, 100)
      }
    })
    this.viewer.requestRender()
  }

  private _draggingChangeHandler() {
    if (!this.display.visible) return
    this.boxGeometry.computeBoundingBox()
    this.boxMeshHelper.box.copy(this.boxGeometry.boundingBox)

    // Dragging the whole section box
    if (this.dragging && !this.currentRange) {
      this._generateOrUpdatePlanes()
      if (this.prevPosition === null) this.prevPosition = this.sphere.position.clone()
      this.prevPosition.sub(this.sphere.position)
      this.prevPosition.negate()
      const verts = this.boxGeometry.attributes.position.array as number[]
      for (let i = 0; i < verts.length; i += 3) {
        verts[i] += this.prevPosition.x
        verts[i + 1] += this.prevPosition.y
        verts[i + 2] += this.prevPosition.z
      }
      this.boxGeometry.attributes.position.needsUpdate = true
      this.boxGeometry.computeVertexNormals()
      this.boxGeometry.computeBoundingBox()
      this.boxGeometry.computeBoundingSphere()

      this.prevPosition = this.sphere.position.clone()
      this.hoverPlane.position.copy(this.prevPosition)
    }

    // this.viewer.getRenderer().clippingPlanes = this.planes
    this.viewer.getRenderer().clippingPlanes = [this.selectPlane]

    this.viewer.getRenderer().clippingVolume = this.getCurrentBox()
    this.emit(DiagramModelEvent.Updated, this.planes)
    this.viewer.requestRender()
  }

  private _generateSimpleCube(width = 0.5, depth = 0.5, height = 0.5) {
    const vertices = [
      [-1 * width, -1 * depth, -1 * height],
      [1 * width, -1 * depth, -1 * height],
      [1 * width, 1 * depth, -1 * height],
      [-1 * width, 1 * depth, -1 * height],
      [-1 * width, -1 * depth, 1 * height],
      [1 * width, -1 * depth, 1 * height],
      [1 * width, 1 * depth, 1 * height],
      [-1 * width, 1 * depth, 1 * height]
    ]

    const indexes = [
      0, 1, 3, 3, 1, 2, 1, 5, 2, 2, 5, 6, 5, 4, 6, 6, 4, 7, 4, 0, 7, 7, 0, 3, 3, 2, 7,
      7, 2, 6, 4, 5, 0, 0, 5, 1
    ]

    const positions = []
    for (const vert of vertices) {
      positions.push(...vert)
    }

    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    g.setIndex(indexes)
    g.computeBoundingBox()
    g.computeVertexNormals()
    return g
  }

  private _generateOrUpdatePlanes() {
    this.planes = this.planes || [
      new Plane(),
      new Plane(),
      new Plane(),
      new Plane(),
      new Plane(),
      new Plane()
    ]

    let index = 0
    const boxArr = this.boxGeometry.attributes.position
    const indexes = [
      0, 1, 3, 3, 1, 2, 1, 5, 2, 2, 5, 6, 5, 4, 6, 6, 4, 7, 4, 0, 7, 7, 0, 3, 3, 2, 7,
      7, 2, 6, 4, 5, 0, 0, 5, 1
    ]

    for (let i = 0; i < indexes.length; i += 6) {
      const a = new Vector3(
        boxArr.getX(indexes[i]),
        boxArr.getY(indexes[i]),
        boxArr.getZ(indexes[i])
      )
      const b = new Vector3(
        boxArr.getX(indexes[i + 1]),
        boxArr.getY(indexes[i + 1]),
        boxArr.getZ(indexes[i + 1])
      )
      const c = new Vector3(
        boxArr.getX(indexes[i + 2]),
        boxArr.getY(indexes[i + 2]),
        boxArr.getZ(indexes[i + 2])
      )
      const plane = this.planes[index]
      plane.setFromCoplanarPoints(a, b, c)
      index++
    }
  }

  private _attachControlsToBox() {
    this.controls?.detach()

    const centre = new Vector3()
    const boxArr = this.boxGeometry.attributes.position.array
    for (let i = 0; i < boxArr.length; i += 3) {
      centre.add(new Vector3(boxArr[i], boxArr[i + 1], boxArr[i + 2]))
    }
    centre.multiplyScalar(1 / 8)
    this.beforeCentre.copy(centre)
    this.sphere.position.copy(centre)

    this.boxMesh.geometry.computeBoundingSphere()
    this.boxMesh.geometry.computeBoundingBox()
    this.controls?.attach(this.sphere)
    this.currentRange = null
    this.prevPosition = null
    // this.hoverPlane.visible = false
    this.controls.showX = true
    this.controls.showY = true
    this.controls.showZ = true
  }

  public getCurrentBox() {
    if (!this.display.visible) return new Box3()
    return this.boxGeometry.boundingBox
  }

  public setBox(targetBox, offset = 0.05) {
    let box
    if (!targetBox) {
      box = this.viewer.getRenderer().boxFromObjects([])
    } else {
      box = targetBox
    }

    if (targetBox) box = targetBox
    else {
      box = new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1))
    }

    if (box.min.x === Infinity) {
      box = new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1))
    }

    const x1 = box.min.x - (box.max.x - box.min.x) * offset
    const y1 = box.min.y - (box.max.y - box.min.y) * offset
    const z1 = box.min.z - (box.max.z - box.min.z) * offset
    const x2 = box.max.x + (box.max.x - box.min.x) * offset
    const y2 = box.max.y + (box.max.y - box.min.y) * offset
    const z2 = box.max.z + (box.max.z - box.min.z) * offset

    const newVertices = [
      x1,
      y1,
      z1,
      x2,
      y1,
      z1,
      x2,
      y2,
      z1,
      x1,
      y2,
      z1,
      x1,
      y1,
      z2,
      x2,
      y1,
      z2,
      x2,
      y2,
      z2,
      x1,
      y2,
      z2
    ]

    const boxVerts = this.boxGeometry.attributes.position.array as number[]
    for (let i = 0; i < newVertices.length; i++) {
      boxVerts[i] = newVertices[i]
    }

    this.boxGeometry.attributes.position.needsUpdate = true
    this.boxGeometry.computeVertexNormals()
    this.boxGeometry.computeBoundingBox()
    this.boxGeometry.computeBoundingSphere()
    this._generateOrUpdatePlanes()
    this._attachControlsToBox()
    this.boxMeshHelper.box.copy(this.boxGeometry.boundingBox)
    this.emit(DiagramModelEvent.Updated, this.planes)
    this.viewer.getRenderer().clippingPlanes = this.planes
    this.viewer.getRenderer().clippingVolume = this.getCurrentBox()
    this.viewer.requestRender()
  }

  public toggle() {
    this.setBox(this.viewer.getRenderer().boxFromObjects([]))
    this.setDirection('top')
    this.enabled = !this._enabled
  }

  public displayOff() {
    this.display.visible = false
  }

  public displayOn() {
    this.display.visible = true
  }

  public setDirection(direction: ClipDirection) {
    if (direction) this.clipDirection = direction
    const size = new Vector3()
    this.boxGeometry.boundingBox.getSize(size)
    let _frontIndex
    this.sphere.position.copy(this.beforeCentre)
    let _offsetX = 0
    let _offsetY = 0
    let _offsetZ = 0
    this.setBox(this.viewer.getRenderer().boxFromObjects([]))
    this.controls.showX = false
    this.controls.showY = false
    this.controls.showZ = false
    switch (direction) {
      case 'top':
        this.selectPlane = this.planes[2]
        this.controls.showZ = true
        _frontIndex = '647'
        _offsetZ = size.z
        break
      case 'bottom':
        this.selectPlane = this.planes[0]
        this.controls.showZ = true
        _frontIndex = '312'
        _offsetZ = -size.z
        break
      case 'front':
        this.selectPlane = this.planes[1]
        this.controls.showX = true
        _frontIndex = '256'
        _offsetX = size.x
        break
      case 'back':
        this.selectPlane = this.planes[3]
        this.controls.showX = true
        _frontIndex = '703'
        _offsetX = -size.x
        break
      case 'right':
        this.selectPlane = this.planes[4]
        this.controls.showY = true
        _frontIndex = '327'
        _offsetY = size.y
        break
      case 'left':
        this.selectPlane = this.planes[5]
        this.controls.showY = true
        _frontIndex = '450'
        _offsetY = -size.y
        break
      default:
        break
    }

    this.sphere.position.copy(
      new Vector3(
        this.sphere.position.x + _offsetX / 2,
        this.sphere.position.y + _offsetY / 2,
        this.sphere.position.z + _offsetZ / 2
      )
    )

    const side = this.sidesSimple[_frontIndex]

    this.currentRange = side.verts

    const boxArr = this.boxGeometry.attributes.position
    let index = 0
    const planeArr = this.plane.attributes.position.array as number[]
    const centre = new Vector3()
    const tempArr = []
    for (let i = 0; i < planeArr.length; i++) {
      if (i % 3 === 0) {
        tempArr.push(boxArr.getX(this.currentRange[index]))
      } else if (i % 3 === 1) {
        tempArr.push(boxArr.getY(this.currentRange[index]))
      } else if (i % 3 === 2) {
        tempArr.push(boxArr.getZ(this.currentRange[index]))
        centre.add(new Vector3(tempArr[i - 2], tempArr[i - 1], tempArr[i]))
        index++
      }
    }

    centre.multiplyScalar(0.25)
    this.hoverPlane.position.copy(centre.applyMatrix4(this.boxMesh.matrixWorld))
    // this.prevPosition = this.hoverPlane.position.clone()
    index = 0
    for (let i = 0; i < planeArr.length; i++) {
      if (i % 3 === 0) {
        planeArr[i] = boxArr.getX(this.currentRange[index]) - centre.x
      } else if (i % 3 === 1) {
        planeArr[i] = boxArr.getY(this.currentRange[index]) - centre.y
      } else if (i % 3 === 2) {
        planeArr[i] = boxArr.getZ(this.currentRange[index]) - centre.z
        index++
      }
    }
    this.currentRange = null
    this.plane.applyMatrix4(this.boxMesh.matrixWorld)
    this.plane.attributes.position.needsUpdate = true
    this.plane.computeBoundingSphere()
    this.plane.computeBoundingBox()
    // this.controls?.detach()
    // this.controls?.attach(this.hoverPlane)
    // this.controls?.updateMatrixWorld()
  }

  public initSelectPoint() {
    this.controls.showX = false
    this.controls.showY = false
    this.controls.showZ = false
    this.selectPointEnable = true
    this.createSelectPoint()
  }

  protected _mouseMove(args) {
    if (!this.selectPointEnable) return
    this.raycaster.setFromCamera(args, this.cameraProvider.renderingCamera)

    let intersectedObjects = []
    console.log(this.display)

    if (this.display.visible)
      intersectedObjects = this.raycaster.intersectObject(this.boxMesh)
    const result =
      (this.renderer.intersections.intersect(
        this.renderer.scene,
        this.renderer.renderingCamera,
        args,
        undefined,
        true,
        this.renderer.clippingVolume
      ) as ExtendedIntersection[]) || []
    console.log(result)

    if (intersectedObjects.length > 0 && result.length > 0)
      this.updatePoint(intersectedObjects, result)
  }

  protected _mouseClick() {
    if (!this.selectPointEnable) return
    if (!this.selectPoint) return

    const sphereGeometry = new CircleGeometry(1, 16)
    switch (this.step) {
      case 0:
        this.point1 = new Mesh(sphereGeometry, this.getPointMaterial(0xffffff))
        this.point1.position.copy(this.selectPoint.position)
        ;(
          this.point1.material as SpeckleBasicMaterial
        ).userData.billboardPos.value.copy(this.selectPoint.position)
        this.display.add(this.point1)
        this.point1.layers.set(ObjectLayers.PROPS)
        this.point1.renderOrder = 1
        this.step += 1
        break
      case 1:
        this.point2 = new Mesh(sphereGeometry, this.getPointMaterial(0xffffff))
        this.point2.position.copy(this.selectPoint.position)
        ;(
          this.point2.material as SpeckleBasicMaterial
        ).userData.billboardPos.value.copy(this.selectPoint.position)
        this.display.add(this.point2)
        this.point2.layers.set(ObjectLayers.PROPS)
        this.point2.renderOrder = 1
        this.step += 1
        this.display.remove(this.selectPoint)
        this.recordPointV3 = this.getTwoSelectPointV3()
        break
      default:
        break
    }
  }

  protected createSelectPoint() {
    if (!this.selectPoint) {
      const sphereGeometry = new CircleGeometry(1, 16)
      this.selectPoint = new Mesh(sphereGeometry, this.getPointMaterial(0xffffff))
      this.selectPoint.layers.set(ObjectLayers.PROPS)
      this.selectPoint.renderOrder = 1
      this.display.add(this.selectPoint)
      this.selectPoint.visible = false
    }
  }

  private updatePoint(intersectedObjects: any, batchObjects: any) {
    if (this.selectPoint) {
      this.selectPoint.visible = true
      const _v3Plane = intersectedObjects[0].point
      const _v3Batch = batchObjects[0].point
      const distance = _v3Plane.distanceTo(_v3Batch)
      if (distance < 0.4) {
        this.selectPoint.position.copy(_v3Plane)
        ;(
          this.selectPoint.material as SpeckleBasicMaterial
        ).userData.billboardPos.value.copy(this.selectPoint.position)
      }
      this.viewer.requestRender()
    }
  }

  private getPointMaterial(color?: number) {
    const material = new SpeckleBasicMaterial(
      { color: color ? color : this._style.pointColor },
      ['BILLBOARD_FIXED']
    )
    material.opacity = 1
    material.transparent = material.opacity < 1
    material.color.convertSRGBToLinear()
    material.toneMapped = false
    material.depthTest = false
    material.billboardPixelHeight =
      this._style.pointPixelHeight * window.devicePixelRatio
    // material.userData.billboardPos.value.copy(this.point.position)
    return material
  }

  public clearPoint() {
    this.display.remove(this.point1)
    this.display.remove(this.point2)
    if (this.selectPoint) this.display.remove(this.selectPoint)
    this.point1 = null
    this.point2 = null
    this.selectPoint = null
    this.step = 0
    this.selectPointEnable = false
    this.viewer.requestRender()
  }

  public getTwoSelectPointV3() {
    const result = {
      point1: this.point1?.position,
      point2: this.point2?.position
    }
    if (result.point1 && result.point2) return result
    //TODO:debug点位
    //   return {
    //     point1: { x: -5.82901619456418, y: 6.50105094909668, z: -0.07977993918848547 },
    //     point2: { x: 9.944105317778137, y: 6.501050949096683, z: 8.433361327975586 }
    //   }
    else
      return {
        point1: {
          x: 21.329846705229706,
          y: 18.661508567899105,
          z: 15.849999972379216
        },
        point2: {
          x: 9.043741543044064,
          y: 8.975437004519652,
          z: 15.849999972379209
        }
      }
  }

  public receiveV2FromVjmap(point1, point2) {
    this.recordPointV3 = this.getTwoSelectPointV3()
    console.log(point1, point2)

    point1 = new Vector2(point1.x, point1.y)
    point2 = new Vector2(point2.x, point2.y)
    let verticalNumber = 0
    const modelPoint1 = new Vector2()
    const modelPoint2 = new Vector2()
    const modelPoint1V3 = this.recordPointV3.point1
    const modelPoint2V3 = this.recordPointV3.point2

    if (this.clipDirection === 'top' || this.clipDirection === 'bottom') {
      modelPoint1.copy(new Vector2(modelPoint1V3.x, modelPoint1V3.y))
      modelPoint2.copy(new Vector2(modelPoint2V3.x, modelPoint2V3.y))
      verticalNumber = modelPoint1V3.z
    } else if (this.clipDirection === 'front' || this.clipDirection === 'back') {
      modelPoint1.copy(new Vector2(modelPoint1V3.y, modelPoint1V3.z))
      modelPoint2.copy(new Vector2(modelPoint2V3.y, modelPoint2V3.z))
      verticalNumber = modelPoint1V3.x
    } else if (this.clipDirection === 'right' || this.clipDirection === 'left') {
      modelPoint1.copy(new Vector2(modelPoint1V3.x, modelPoint1V3.z))
      modelPoint2.copy(new Vector2(modelPoint2V3.x, modelPoint2V3.z))
      verticalNumber = modelPoint1V3.y
    }

    const vjmapDistance = point1.distanceTo(point2)
    const modelDistance = modelPoint1.distanceTo(modelPoint2)
    const _scale = modelDistance / vjmapDistance

    console.log('vjmapDistance', vjmapDistance)
    console.log('modelDistance', modelDistance)
    console.log('_scale', _scale)

    point1.copy(new Vector2(point1.x * _scale, point1.y * _scale))
    point2.copy(new Vector2(point2.x * _scale, point2.y * _scale))

    const modelθ =
      Math.atan2(modelPoint1.y - modelPoint2.y, modelPoint1.x - modelPoint2.x) *
      (180 / Math.PI)

    const vjmapθ =
      Math.atan2(point1.y - point2.y, point1.x - point2.x) * (180 / Math.PI)
    const midpoint = this.getMidpoint(point1, point2)
    const newPoint1 = this.rotatePointAroundCenter(point1, midpoint, modelθ - vjmapθ)
    const newPoint2 = this.rotatePointAroundCenter(point2, midpoint, modelθ - vjmapθ)

    const offsetX = modelPoint1.x - newPoint1.x
    const offsetY = modelPoint1.y - newPoint1.y
    newPoint1.add(new Vector2(offsetX, offsetY))
    newPoint2.add(new Vector2(offsetX, offsetY))

    this.recordTransfrom = {
      scale: _scale,
      theta: modelθ - vjmapθ,
      offsetX,
      offsetY,
      midpoint,
      clipDirection: this.clipDirection,
      verticalNumber
    }
  }

  public recevieV2ToZoom(receivePoint) {
    console.log('vj传过来的坐标', receivePoint)

    const point = new Vector2(receivePoint.x, receivePoint.y)
    point.copy(
      new Vector2(
        point.x * this.recordTransfrom.scale,
        point.y * this.recordTransfrom.scale
      )
    )
    const newPoint = this.rotatePointAroundCenter(
      point,
      this.recordTransfrom.midpoint,
      this.recordTransfrom.theta
    )
    newPoint.add(
      new Vector2(this.recordTransfrom.offsetX, this.recordTransfrom.offsetY)
    )

    const newPointV3 = new Vector3()

    if (this.clipDirection === 'top' || this.clipDirection === 'bottom') {
      newPointV3.copy(
        new Vector3(newPoint.x, newPoint.y, this.recordTransfrom.verticalNumber)
      )
    } else if (this.clipDirection === 'front' || this.clipDirection === 'back') {
      newPointV3.copy(
        new Vector3(this.recordTransfrom.verticalNumber, newPoint.x, newPoint.y)
      )
    } else if (this.clipDirection === 'right' || this.clipDirection === 'left') {
      newPointV3.copy(
        new Vector3(newPoint.x, this.recordTransfrom.verticalNumber, newPoint.y)
      )
    }

    const _cameraPosition = this.cameraProvider.renderingCamera.position
    const t = 0.1
    const _origin = new Vector3()
    _origin.copy(newPointV3).lerp(_cameraPosition, t)
    console.log('转换过来的坐标', _origin, newPointV3)

    this.renderer.speckleCamera?.controls?.fromPositionAndTarget(
      new Vector3(_origin.x, _origin.y, _origin.z),
      new Vector3(newPointV3.x, newPointV3.y, newPointV3.z)
    )
  }

  rotatePointAroundCenter(point, center, thetaDegrees) {
    // 将角度转换为弧度
    const thetaRadians = thetaDegrees * (Math.PI / 180)

    // 计算相对于中心点的坐标
    const dx = point.x - center.x
    const dy = point.y - center.y

    // 使用旋转矩阵计算新的相对于中心点的坐标
    const newDx = dx * Math.cos(thetaRadians) - dy * Math.sin(thetaRadians)
    const newDy = dx * Math.sin(thetaRadians) + dy * Math.cos(thetaRadians)

    // 返回旋转后相对于原坐标系的坐标
    return new Vector2(newDx + center.x, newDy + center.y)
  }

  getMidpoint(pointA, pointB) {
    return {
      x: (pointA.x + pointB.x) / 2,
      y: (pointA.y + pointB.y) / 2
    }
  }

  public transformCameraPositionToV2() {
    if (!this.recordTransfrom) return
    const _cameraPosition = this.cameraProvider.renderingCamera.position
    const _cameraLookAt = new Vector3(0, 0, -1)
      .applyQuaternion(this.cameraProvider.renderingCamera.quaternion)
      .normalize()
    const _cameraPositionV2 = new Vector2()
    const _cameraLookAtV2 = new Vector2()
    if (this.clipDirection === 'top' || this.clipDirection === 'bottom') {
      _cameraPositionV2.copy(new Vector2(_cameraPosition.x, _cameraPosition.y))
      _cameraLookAtV2.copy(new Vector2(_cameraLookAt.x, _cameraLookAt.y))
    } else if (this.clipDirection === 'front' || this.clipDirection === 'back') {
      _cameraPositionV2.copy(new Vector2(_cameraPosition.y, _cameraPosition.z))
      _cameraLookAtV2.copy(new Vector2(_cameraLookAt.y, _cameraLookAt.z))
    } else if (this.clipDirection === 'right' || this.clipDirection === 'left') {
      _cameraPositionV2.copy(new Vector2(_cameraPosition.x, _cameraPosition.z))
      _cameraLookAtV2.copy(new Vector2(_cameraLookAt.x, _cameraLookAt.z))
    }
    const newPointV2 = this.rotatePointAroundCenter(
      _cameraPositionV2,
      new Vector2(),
      -this.recordTransfrom.theta
    )
    newPointV2.copy(
      new Vector2(
        newPointV2.x / this.recordTransfrom.scale,
        newPointV2.y / this.recordTransfrom.scale
      )
    )
    newPointV2.add(
      new Vector2(-this.recordTransfrom.offsetX, -this.recordTransfrom.offsetY)
    )

    return {
      position: newPointV2,
      target: _cameraLookAtV2
    }
  }

  public receiveBase64Map(source, width, height) {
    const loader = new TextureLoader()
    const geometry = new PlaneGeometry(width, height)
    const texture = loader.load(source, () => {
      const material = new MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.3,
        side: DoubleSide
      })
      const mesh = new Mesh(geometry, material)
      this.viewer.getRenderer().scene.add(mesh)
      mesh.layers.set(ObjectLayers.PROPS)

      const _transfrom = this.recordTransfrom
      mesh.scale.set(_transfrom.scale, _transfrom.scale, _transfrom.scale)
      this.mapPlane = mesh

      let target

      if (
        this.recordTransfrom.clipDirection === 'top' ||
        this.recordTransfrom.clipDirection === 'bottom'
      ) {
        target = new Vector3(
          this.recordTransfrom.offsetX,
          this.recordTransfrom.offsetY,
          this.recordTransfrom.verticalNumber + 0.02
        )
      } else if (
        this.recordTransfrom.clipDirection === 'front' ||
        this.recordTransfrom.clipDirection === 'back'
      ) {
        target = new Vector3(
          this.recordTransfrom.verticalNumber + 0.02,
          this.recordTransfrom.offsetX,
          this.recordTransfrom.offsetY
        )
      } else if (
        this.recordTransfrom.clipDirection === 'right' ||
        this.recordTransfrom.clipDirection === 'left'
      ) {
        target = new Vector3(
          this.recordTransfrom.offsetX,
          this.recordTransfrom.verticalNumber + 0.02,
          this.recordTransfrom.offsetY
        )
      }
      mesh.position.copy(target)
      this.viewer.requestRender()
    })
  }

  public clearMapPlane() {
    if (this.mapPlane) this.mapPlane.visible = false
    this.viewer.requestRender()
  }

  public getModelCenter() {
    const box = this.viewer.getRenderer().boxFromObjects([])
    const v3 = new Vector3()
    box.getCenter(v3)
    return v3
  }
}
