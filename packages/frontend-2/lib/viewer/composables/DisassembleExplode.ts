/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-08-09 14:07:49
 * @lastTime : 2024-08-20 14:30:08
 * @LastAuthor : Do not edit
 * @文件路径 : /lib/viewer/composables/DisassembleExplode.ts
 */

import {
  Box3,
  ObjectLayers,
  SelectionEvent,
  SelectionExtension,
  Vector3,
  BatchObject
} from '@speckle/viewer'
import {
  Object3D,
  BufferGeometry,
  LineBasicMaterial,
  Line,
  ArrowHelper,
  ConeGeometry,
  MeshBasicMaterial,
  Mesh,
  BoxGeometry,
  BufferAttribute,
  LineDashedMaterial
} from 'three'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'
import { transformList } from './transform'

export class DisassembleExplode extends SelectionExtension {
  /** This object will recieve the TransformControls translation */
  private dummyAnchor: Object3D = new Object3D()
  /** Stock three.js gizmo */
  private transformControls: TransformControls = null
  private isOpenDummyAnchor = false

  protected transformChangeObjList: any[] = []
  private objClones = new Map()
  private rvsLines = new Map()

  private lineMaterial = new LineDashedMaterial({
    color: 0xff0000, // 线条颜色
    dashSize: 0.5, // 虚线中的短划线长度
    gapSize: 0.2 // 虚线中的间隔长度
  })

  public clickEventBool = false
  public startCenter: Vector3 = new Vector3()
  public dragLine: Line | null = null
  public arrowHelper: ArrowHelper | null = null
  public selectBatchs: any[] = []
  public range = 0
  public explodeDiretion = 'x'

  public init() {
    /** We set the layers to PROPS so that the viewer regular pipeline ignores it */
    this.dummyAnchor.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.dummyAnchor)
    this.initGizmo()
  }

  public toggleGizmo(visible: boolean) {
    this.clearSelection()

    if (!visible) {
      this.transformControls.detach()
      if (this.arrowHelper) this.viewer.getRenderer().scene.remove(this.arrowHelper)
      this.arrowHelper?.children.forEach((item: any) => {
        item?.geometry.dispose()
      })
      this.arrowHelper = null
    }

    this.isOpenDummyAnchor = visible
    this.viewer.selection.clickEventBool = !visible
    this.clickEventBool = visible

    const size = this.viewer.World.worldSize
    this.range = Math.sqrt(size.x * size.x + size.y * size.y + size.z * size.z)
  }

  public resetAllObject() {
    this.transformChangeObjList.forEach((item) => {
      const nodes = this.viewer.getWorldTree().findId(item.objectId)
      if (nodes) {
        nodes.forEach((node: TreeNode) => {
          const rvsNodes = this.viewer
            .getWorldTree()
            .getRenderTree()
            .getRenderViewNodesForNode(node, node)
            .map((rvNode) => rvNode.model.renderView)
          rvsNodes.forEach((rvs) => {
            const batchObject = this.viewer.getRenderer().getObject(rvs)
            batchObject.transformTRS(new Vector3(), undefined, undefined, undefined)
          })
        })
      }
    })
    this.clearSelection()
    this.transformControls.detach()
    for (const cube of this.objClones.values()) {
      this.viewer.getRenderer().scene.remove(cube)
    }
  }

  public resetObject() {
    for (const k in this.selectionRvs) {
      const batchObject = this.viewer.getRenderer().getObject(this.selectionRvs[k])
      batchObject.transformTRS(new Vector3(), undefined, undefined, undefined)
    }
    this.clearSelection()
    this.transformControls.detach()
    for (const cube of this.objClones.values()) {
      this.viewer.getRenderer().scene.remove(cube)
    }
    this.objClones.clear()
  }

  public getResetObject() {
    const _res = []
    this.transformChangeObjList.forEach((item) => {
      _res.push({
        objectId: item.objectId,
        translation: item.batchObject.translation
      })
    })
    const batchs = this.viewer.getRenderer().batcher.getBatches()
    return _res
  }

  public clearResetObject() {
    this.transformChangeObjList = []
  }

  public setObjectPosition(objList?: any[]) {
    if (!objList) objList = transformList
    objList.forEach((item) => {
      const nodes = this.viewer.getWorldTree().findId(item.objectId)
      nodes.forEach((node) => {
        const rvsNodes = this.viewer
          .getWorldTree()
          .getRenderTree()
          .getRenderViewNodesForNode(node, node)
          .map((rvNode) => rvNode.model.renderView)
        rvsNodes.forEach((rvs) => {
          const batchObject = this.viewer.getRenderer().getObject(rvs)
          const v3 = new Vector3(
            item.translation.x,
            item.translation.y,
            item.translation.z
          )
          batchObject.transformTRS(v3, undefined, undefined, undefined)
        })
      })
    })
    this.viewer.requestRender()
  }

  public selectObjects(ids: Array<string>, multiSelect = false) {
    super.selectObjects(ids, multiSelect)
    this.updateGizmo(ids.length ? true : false)
  }

  protected onObjectClicked(selection: SelectionEvent) {
    if (!this.clickEventBool) return
    // /** Do whatever the base extension is doing */
    super.onObjectClicked(selection)
    /** Update the anchor and gizmo location */
    this.updateGizmo(selection ? true : false)
  }

  private initGizmo() {
    /** Create a new TransformControls gizmo */
    this.transformControls = new TransformControls(
      this.viewer.getRenderer().renderingCamera,
      this.viewer.getRenderer().renderer.domElement
    )
    /** The gizmo creates an entire hierarchy of children internally,
     *  and three.js objects do not inherit parent layer values, so
     *  we must set all the child gizmo objects to the desired layer manually
     */
    for (let k = 0; k < this.transformControls.children.length; k++) {
      this.transformControls.children[k].traverse((obj) => {
        obj.layers.set(ObjectLayers.PROPS)
      })
    }
    /** Set the raycaster's layer as well */
    this.transformControls.getRaycaster().layers.set(ObjectLayers.PROPS)
    /** We set the overall gizmo size */
    this.transformControls.setSize(0.5)

    /** These are the TransformControls events */
    this.transformControls.addEventListener('change', (event) => {
      /** We request a render each time we interact with the gizmo */
      this.viewer.requestRender()
    })
    this.transformControls.addEventListener('dragging-changed', (event) => {
      /** When we start dragging the gizmo, we disable the camera controls
       *  and re-enable them once we're done
       */
      const val = !!event.value
      if (val) {
        this.cameraProvider.enabled = !val
      } else {
        setTimeout(() => {
          this.cameraProvider.enabled = !val
        }, 100)
      }
    })
    this.transformControls.addEventListener(
      'objectChange',
      this.onAnchorChanged.bind(this)
    )

    /** We add the gizmo to the scene */
    this.viewer.getRenderer().scene.add(this.transformControls)
  }

  /** This positions the anchor and gizmo to the center of the selected objects
   *  bounds. Note that a single selection might yield multiple individual objects
   *  to getting selected
   */
  private updateGizmo(attach: boolean) {
    if (!this.isOpenDummyAnchor) return
    const box = new Box3()
    for (const k in this.selectionRvs) {
      const batchObject = this.viewer.getRenderer().getObject(this.selectionRvs[k])
      if (!batchObject) continue
      if (!this.objClones.has(k)) {
        const cube = this.creatBox(batchObject.aabb)
        this.objClones.set(k, cube)
      }
      box.union(batchObject.aabb)
    }
    const center = box.getCenter(new Vector3())
    this.startCenter.copy(center)

    if (!center.equals(this.dummyAnchor.position)) {
      if (this.arrowHelper) this.viewer.getRenderer().scene.remove(this.arrowHelper)
      this.arrowHelper?.children.forEach((item: any) => {
        item?.geometry.dispose()
      })
      this.arrowHelper = null
    }

    this.dummyAnchor.position.copy(center)
    if (attach) {
      this.transformControls.attach(this.dummyAnchor)
    } else {
      this.transformControls.detach()
    }
  }

  /** This is where the transformation gets applied */
  private onAnchorChanged(event) {
    /** We get the bounds of the entire group on rvs, since clicking
     *  on a single object might yield multiple objects (hosted elements,
     *  multiple display values, etc)
     */
    const box = new Box3()
    for (const k in this.selectionRvs) {
      box.union(this.selectionRvs[k].aabb)
    }
    /** We get the center of the accumulated box */
    const center = box.getCenter(new Vector3())

    this.selectBatchs = []

    for (const k in this.selectionRvs) {
      const batchObject = this.viewer.getRenderer().getObject(this.selectionRvs[k])

      this.selectedNodes.forEach((item) => {
        const _res = this.transformChangeObjList.find((_item) => {
          return _item.objectId === item.model.raw.id
        })
        if (!_res) {
          this.transformChangeObjList.push({
            batchObject,
            objectId: item.model.raw.id
          })
        } else {
          this.transformChangeObjList.map((_item) => {
            if (_item.objectId === item.model.raw.id) {
              return {
                batchObject,
                objectId: item.model.raw.id
              }
            } else {
              return _item
            }
          })
        }
      })

      /** Only objects of type mesh can have batch objects.
       *  Lines and points do not
       */
      if (!batchObject) continue

      /** This is where we moved the gizmo to */
      const anchorPos = new Vector3().copy(this.dummyAnchor.position)
      /** We subtract the group's bounds center, to keep individual object
       *  offsets consistent
       */
      anchorPos.sub(center)

      /** Apply the transformation */

      batchObject.transformTRS(anchorPos, undefined, undefined, undefined)
      this.selectBatchs.push({
        batchObject,
        localOrigin: new Vector3().copy(anchorPos),
        center: batchObject.aabb.getCenter(new Vector3())
      })
    }

    if (this.dragLine) {
      this.viewer.getRenderer().scene.remove(this.dragLine)
      this.dragLine?.geometry.dispose()
    }
    this.dragLine = null

    const point = []
    const start = new Vector3(
      this.startCenter.x,
      this.startCenter.y,
      this.startCenter.z
    )
    const end = new Vector3(
      this.dummyAnchor.position.x,
      this.dummyAnchor.position.y,
      this.dummyAnchor.position.z
    )
    point.push(start)
    point.push(end)
    const dir = end.sub(start)
    dir.normalize()
    const origin = start.clone()
    const length = this.dummyAnchor.position.distanceTo(origin)
    const hex = 0x0000ff
    if (this.arrowHelper) {
      this.arrowHelper.setLength(length, length * 0.1)
      this.arrowHelper.setDirection(dir)
    } else {
      this.arrowHelper = new ArrowHelper(dir, origin, length, hex, length * 0.1)
      this.viewer.getRenderer().scene.add(this.arrowHelper)
      this.arrowHelper.children.forEach((item) => item.layers.set(ObjectLayers.PROPS))
    }
  }

  public setExplode(time: any) {
    if (!this.clickEventBool) return
    for (let i = 0; i < this.selectBatchs.length; i++) {
      const item = this.selectBatchs[i]
      const batch = item.batchObject
      batch.transformTRS(new Vector3(), undefined, undefined, undefined)
      const center = batch.aabb.getCenter(new Vector3())
      const dir = center.sub(this.viewer.World.worldOrigin)
      let _v3
      switch (this.explodeDiretion) {
        case 'x':
          _v3 = new Vector3(((dir.x * time) / 2) * this.range, 0, 0)
          break
        case 'y':
          _v3 = new Vector3(0, ((dir.x * time) / 2) * this.range, 0)
          break
        case 'z':
          _v3 = new Vector3(0, 0, ((dir.x * time) / 2) * this.range)
          break
      }
      _v3.add(item.localOrigin as Vector3)
      batch.transformTRS(_v3, undefined, undefined, undefined)
    }

    const box = new Box3()
    for (const k in this.selectionRvs) {
      if (this.objClones.has(k)) {
        const cube = this.objClones.get(k)
        const cubeBox = new Box3()
        cubeBox.setFromObject(cube)
        box.union(cubeBox)
        const moves = cubeBox.clone()
        const currentCenter = moves.getCenter(new Vector3())
        const offset = this.dummyAnchor.position.clone().sub(currentCenter)
        moves.min.add(offset)
        moves.max.add(offset)
        this.markingLine(k, cubeBox, moves)
      }
    }
    this.viewer.requestRender()
  }

  public setExplodeDiretion(type: string) {
    this.explodeDiretion = type
  }

  private creatBox(box: Box3) {
    const center = box.getCenter(new Vector3())
    const size = new Vector3()
    box.getSize(size)
    const geometry = new BoxGeometry(size.x, size.y, size.z)
    // const material = new MeshBasicMaterial({ color: 0x9de6e3, wireframe: true })
    const material = new MeshBasicMaterial({ color: 0x9de6e3, wireframe: true })
    const cube = new Mesh(geometry, material)
    cube.position.copy(center)
    this.viewer.getRenderer().scene.add(cube)
    cube.layers.set(ObjectLayers.PROPS)
    return cube
  }

  private markingLine(id: string, b1: Box3, b2: Box3) {
    const faces1 = this.getBoxFacesFromBox3(b1)
    const faces2 = this.getBoxFacesFromBox3(b2)
    const facesBE = this.getBoxClosestFace(faces1, faces2)
    if (this.rvsLines.has(id)) {
      // 更新逻辑
      const linesed = this.rvsLines.get(id)
      for (let index = 0; index < facesBE.faceBegin.length; index++) {
        const start = facesBE.faceBegin[index]
        const end = facesBE.faceEnd[index]
        const line = linesed[index]

        // 确保几何体存在且是 BufferGeometry 类型
        if (!line.geometry || !(line.geometry instanceof BufferGeometry)) {
          line.geometry = new BufferGeometry()
        }

        // 更新几何体的顶点位置
        const positions = new Float32Array([
          start.x,
          start.y,
          start.z,
          end.x,
          end.y,
          end.z
        ])
        line.geometry.setAttribute('position', new BufferAttribute(positions, 3))
        line.geometry.attributes.position.needsUpdate = true
        // 重新计算线段距离
        line.computeLineDistances()
        line.layers.set(ObjectLayers.PROPS)
      }
    } else {
      const lines = []
      for (let index = 0; index < facesBE.faceBegin.length; index++) {
        const start = facesBE.faceBegin[index]
        const end = facesBE.faceEnd[index]
        const geometry = new BufferGeometry().setFromPoints([start, end])
        // const material = new LineBasicMaterial({ color: 0x0000ff })
        const line = new Line(geometry, this.lineMaterial)
        line.computeLineDistances()
        this.viewer.getRenderer().scene.add(line)
        geometry.attributes.position.needsUpdate = true
        line.layers.set(ObjectLayers.PROPS)
        lines.push(line)
      }
      this.rvsLines.set(id, lines)
    }
  }

  private getBoxFacesFromBox3(box3: Box3) {
    // 获取包围盒的最小和最大点
    const min = box3.min
    const max = box3.max

    // 生成包围盒的 8 个顶点
    const vertices = [
      new Vector3(min.x, min.y, min.z), // 0
      new Vector3(max.x, min.y, min.z), // 1
      new Vector3(max.x, max.y, min.z), // 2
      new Vector3(min.x, max.y, min.z), // 3
      new Vector3(min.x, min.y, max.z), // 4
      new Vector3(max.x, min.y, max.z), // 5
      new Vector3(max.x, max.y, max.z), // 6
      new Vector3(min.x, max.y, max.z) // 7
    ]

    // 定义 6 个面，每个面由 4 个顶点组成
    const faces = [
      // 前面
      [vertices[0], vertices[1], vertices[2], vertices[3]],
      // 后面
      [vertices[4], vertices[5], vertices[6], vertices[7]],
      // 左面
      [vertices[0], vertices[3], vertices[7], vertices[4]],
      // 右面
      [vertices[1], vertices[2], vertices[6], vertices[5]],
      // 上面
      [vertices[3], vertices[2], vertices[6], vertices[7]],
      // 下面
      [vertices[0], vertices[1], vertices[5], vertices[4]]
    ]

    return faces
  }

  private getBoxClosestFace(faces1: Array<Vector3[]>, faces2: Array<Vector3[]>) {
    let closestDistance = Infinity
    let closestFaceVertices1: Vector3[] = []
    let closestFaceVertices2: Vector3[] = []
    for (const face1 of faces1) {
      const center1 = this.getFaceCenter(face1)
      for (const face2 of faces2) {
        const center2 = this.getFaceCenter(face2)
        // 计算两个面中心点之间的距离
        const distance = center1.distanceTo(center2)
        // 找到最小距离的面
        if (distance < closestDistance) {
          closestDistance = distance
          closestFaceVertices1 = face1
          closestFaceVertices2 = face2
        }
      }
    }
    return {
      faceBegin: closestFaceVertices1,
      faceEnd: closestFaceVertices2
    }
  }
  private getFaceCenter(vertices: Vector3[]) {
    if (vertices.length !== 4) {
      throw new Error('输入必须包含 4 个顶点')
    }

    // 初始化中心点
    const center = new Vector3(0, 0, 0)

    // 计算所有顶点的总和
    for (const vertex of vertices) {
      center.add(vertex)
    }

    // 计算平均值
    center.divideScalar(vertices.length)

    return center
  }
}
