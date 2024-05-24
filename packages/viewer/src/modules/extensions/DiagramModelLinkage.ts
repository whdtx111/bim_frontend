/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-05-23 10:22:08
 * @lastTime : 2024-05-23 16:02:45
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/DiagramModelLinkage.ts
 */
import { Extension } from './core-extensions/Extension'
import { IViewer, ObjectLayers } from '../../IViewer'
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
  SphereGeometry,
  BoxGeometry
} from 'three'
export type ClipDirection = 'front' | 'back' | 'top' | 'bottom' | 'right' | 'left'

export class DiagramModelLinkage extends Extension {
  protected LinkGroup: Group
  protected boxGeometry: BufferGeometry
  protected boxMaterial: MeshStandardMaterial
  protected boxMesh: Mesh
  protected boxMeshHelper: Box3Helper
  protected boxMeshHelperMaterial: LineBasicMaterial
  private _enabled = false
  public get enabled() {
    return this._enabled
  }
  public set enabled(value: boolean) {
    this._enabled = value
    this.LinkGroup.visible = value
    this.viewer.getRenderer().renderer.localClippingEnabled = value
    this.viewer.requestRender()
  }

  constructor(viewer: IViewer) {
    super(viewer)

    this.viewer = viewer

    this.viewer.getRenderer().renderer.localClippingEnabled = false
    this.LinkGroup = new Group()
    this.LinkGroup.name = 'SectionBox'
    this.LinkGroup.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.LinkGroup)

    this.boxGeometry = new BoxGeometry(100, 100, 10)
    this.boxMaterial = new MeshStandardMaterial({
      color: 0x00ffff,
      opacity: 0,
      wireframe: false,
      side: DoubleSide
    })
    this.boxGeometry.computeBoundingBox()

    this.boxMesh = new Mesh(this.boxGeometry, this.boxMaterial)
    this.boxMesh.visible = false
    this.boxMesh.layers.set(ObjectLayers.PROPS)

    this.LinkGroup.add(this.boxMesh)

    this.boxMeshHelper = new Box3Helper(this.boxGeometry.boundingBox)
    this.boxMeshHelper.material = new LineBasicMaterial({
      color: 0x0a66ff,
      opacity: 0.4
    })

    this.boxMeshHelper.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.boxMeshHelper)

    this.viewer.requestRender()
  }
}
