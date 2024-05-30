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
  Material,
  BufferAttribute,
  Raycaster,
  DoubleSide,
  SphereGeometry
} from 'three'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'
import { IViewer, ObjectLayers } from '../../IViewer'
import { Extension } from './core-extensions/Extension'
import { CameraControllerEvent, ICameraProvider } from './core-extensions/Providers'
import { ISectionProvider } from './core-extensions/Providers'
export type ClipDirection = 'front' | 'back' | 'top' | 'bottom' | 'right' | 'left'

export enum SectionToolEvent {
  DragStart = 'section-box-drag-start',
  DragEnd = 'section-box-drag-end',
  Updated = 'section-box-changed'
}

export class DiagramModelLinkage extends Extension implements ISectionProvider {
  public get inject() {
    return [ICameraProvider.Symbol]
  }

  public get provide(): string {
    return ISectionProvider.Symbol
  }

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

  protected prevPosition: Vector3
  protected attachedToBox: boolean

  protected controls: TransformControls
  protected allowSelection: boolean

  protected raycaster: Raycaster
  protected selectRaycaster: Raycaster

  private _enabled = false
  public get enabled() {
    return this._enabled
  }

  public set enabled(value: boolean) {
    this._enabled = value
    this.display.visible = value
    this.viewer.getRenderer().renderer.localClippingEnabled = value
    this.emit(SectionToolEvent.Updated, this.planes)
    this.viewer.requestRender()
  }

  constructor(viewer: IViewer, protected cameraProvider: ICameraProvider) {
    super(viewer)
    this.viewer = viewer

    this.viewer.getRenderer().renderer.localClippingEnabled = true

    this.dragging = false
    this.display = new Group()
    this.display.name = 'SectionBox'
    this.display.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.display)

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
        wireframe: false,
        color: 0x0a66ff,
        metalness: 0.1,
        roughness: 0.75
      })
    )
    this.hoverPlane.visible = false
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

    this.cameraProvider.on(CameraControllerEvent.ProjectionChanged, () => {
      this._setupControls()
      this._attachControlsToBox()
    })
    this.cameraProvider.on(CameraControllerEvent.FrameUpdate, (data: boolean) => {
      this.allowSelection = !data
    })
    this.enabled = false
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
        this.emit(SectionToolEvent.DragStart)
        this.dragging = val
        this.cameraProvider.enabled = !val
      } else {
        this.emit(SectionToolEvent.DragEnd)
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

    // Dragging a side / plane
    if (this.dragging && this.currentRange) {
      this._generateOrUpdatePlanes()
      if (this.prevPosition === null)
        this.prevPosition = this.hoverPlane.position.clone()
      this.prevPosition.sub(this.hoverPlane.position)
      this.prevPosition.negate()
      const boxArr = this.boxGeometry.attributes.position.array as number[]
      for (let i = 0; i < this.currentRange.length; i++) {
        const index = this.currentRange[i]
        boxArr[3 * index] += this.prevPosition.x
        boxArr[3 * index + 1] += this.prevPosition.y
        boxArr[3 * index + 2] += this.prevPosition.z
      }

      this.prevPosition = this.hoverPlane.position.clone()
      this.boxGeometry.attributes.position.needsUpdate = true
      this.boxGeometry.computeVertexNormals()
      this.boxGeometry.computeBoundingBox()
      this.boxGeometry.computeBoundingSphere()
    }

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
    }

    this.viewer.getRenderer().clippingPlanes = this.planes
    // this.viewer.getRenderer().clippingPlanes = [this.selectPlane]

    this.viewer.getRenderer().clippingVolume = this.getCurrentBox()
    this.emit(SectionToolEvent.Updated, this.planes)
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
    this.sphere.position.copy(centre)

    this.boxMesh.geometry.computeBoundingSphere()
    this.boxMesh.geometry.computeBoundingBox()
    this.controls?.attach(this.sphere)
    this.currentRange = null
    this.prevPosition = null
    this.hoverPlane.visible = false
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
    this.emit(SectionToolEvent.Updated, this.planes)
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
    this.controls.showX = true
    this.controls.showY = true
    this.controls.showZ = true
    switch (direction) {
      case 'top':
        this.selectPlane = this.planes[2]
        this.controls.showZ = true

        break
      case 'bottom':
        this.selectPlane = this.planes[0]
        this.controls.showZ = true

        break
      case 'front':
        this.selectPlane = this.planes[1]
        this.controls.showX = true

        break
      case 'back':
        this.selectPlane = this.planes[3]
        this.controls.showX = true

        break
      case 'right':
        this.selectPlane = this.planes[4]
        this.controls.showY = true

        break
      case 'left':
        this.selectPlane = this.planes[5]
        this.controls.showY = true

        break
      default:
        break
    }
  }

  //   initSelectPoint() {}
}
