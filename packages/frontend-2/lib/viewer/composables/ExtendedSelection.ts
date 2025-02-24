/*
 * @description :
 * @author : Chi11ax
 * @date : 2023-11-27 09:16:03
<<<<<<< HEAD
 * @lastTime : 2024-12-18 14:53:59
=======
 * @lastTime : 2025-01-16 14:49:48
>>>>>>> e3da5b59 (update：全景测试  以及修改bug)
 * @LastAuthor : Do not edit
 * @文件路径 : /packages/frontend-2/lib/viewer/composables/ExtendedSelection.ts
 */
import { UpdateFlags } from '@speckle/viewer'
import { ObjectLayers, SelectionEvent, SelectionExtension } from '@speckle/viewer'
import {
  Object3D,
  Vector3,
  Box3,
  MeshBasicMaterial,
  LineDashedMaterial,
  BufferAttribute,
  BufferGeometry,
  Line
} from 'three'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'

export class ExtendedSelection extends SelectionExtension {
  /** This object will recieve the TransformControls translation */
  private dummyAnchor: Object3D = new Object3D()
  /** Stock three.js gizmo */
  private transformControls: TransformControls | undefined
  private isOpenDummyAnchor = false

  public transformChangeObjList: any[] = []

  private lastGizmoTranslation: Vector3 = new Vector3()

  // box功能改版
  private objClones = new Map()
  private rvsLines = new Map()
  private material = new MeshBasicMaterial({ color: 0x9de6e3, wireframe: true })
  private lineMaterial = new LineDashedMaterial({
    color: 0xff0000, // 线条颜色
    dashSize: 0.5, // 虚线中的短划线长度
    gapSize: 0.2 // 虚线中的间隔长度
  })

  public init() {
    /** We set the layers to PROPS so that the viewer regular pipeline ignores it */
    this.dummyAnchor.layers.set(ObjectLayers.PROPS)
    this.viewer.getRenderer().scene.add(this.dummyAnchor)
    this.initGizmo()
  }

  public selectObjects(ids: Array<string>, multiSelect = false) {
    super.selectObjects(ids, multiSelect)
    this.updateGizmo(ids.length ? true : false)
  }

  protected onObjectClicked(selection: SelectionEvent) {
    /** Do whatever the base extension is doing */
    super.onObjectClicked(selection)
    /** Update the anchor and gizmo location */
    this.updateGizmo(selection ? true : false)
  }

  private initGizmo() {
    const camera = this.viewer.getRenderer().renderingCamera
    if (!camera) {
      throw new Error('Cannot init move gizmo with no camera')
    }
    /** Create a new TransformControls gizmo */
    this.transformControls = new TransformControls(
      camera,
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
    this.transformControls.addEventListener('change', () => {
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
      box.union(batchObject.aabb)
    }
    const center = box.getCenter(new Vector3())
    this.dummyAnchor.position.copy(center)
    this.lastGizmoTranslation.copy(this.dummyAnchor.position)
    if (this.transformControls) {
      if (attach) {
        this.transformControls.attach(this.dummyAnchor)
      } else {
        this.transformControls.detach()
      }
    }
  }

  /** This is where the transformation gets applied */
  private onAnchorChanged() {
    /** We get the bounds of the entire group on rvs, since clicking
     *  on a single object might yield multiple objects (hosted elements,
     *  multiple display values, etc)
     */
    // const box = new Box3()
    // for (const k in this.selectionRvs) {
    //   box.union(this.selectionRvs[k].aabb)
    // }
    // /** We get the center of the accumulated box */
    // const center = box.getCenter(new Vector3())

    for (const k in this.selectionRvs) {
      const batchObject = this.viewer.getRenderer().getObject(this.selectionRvs[k])

      this.selectedNodes.forEach((item, index) => {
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
      const anchorPosDelta = anchorPos.sub(this.lastGizmoTranslation)
      /** We subtract the group's bounds center, to keep individual object
       *  offsets consistent
       */
      // anchorPos.sub(center)
      /** Apply the transformation */
      batchObject.transformTRS(
        anchorPosDelta.add(batchObject.translation),
        undefined,
        undefined,
        undefined
      )
    }
    this.lastGizmoTranslation.copy(this.dummyAnchor.position)
    this.viewer.requestRender(UpdateFlags.RENDER_RESET | UpdateFlags.SHADOWS)
  }

  public toggleGizmo(visible: boolean) {
    this.clearSelection()
    if (!visible) {
      this.transformControls?.detach()
    }
    this.isOpenDummyAnchor = visible
  }
  public resetAllObject() {
    this.transformChangeObjList.forEach((item) => {
      const nodes = this.viewer.getWorldTree().findId(item.objectId)
      nodes.forEach((node) => {
        const rvsNodes = this.viewer
          .getWorldTree()
          .getRenderTree()
          .getRenderViewNodesForNode(node, node)
          .map((rvNode) => rvNode.model.renderView)
        rvsNodes.forEach((rvs) => {
          const batchObject = this.viewer.getRenderer().getObject(rvs)
          batchObject.transformTRS(new Vector3(), undefined, undefined, undefined)
          this.transformChangeObjList.push({
            batchObject,
            objectId: node.model.id,
            groupId: node.model.id
          })
        })
      })
    })
    this.clearSelection()
    this.transformControls.detach()
    for (const cube of this.objClones.values()) {
      this.viewer.getRenderer().scene.remove(cube)
    }
    this.objClones.clear()
    for (const lines of this.rvsLines.values()) {
      for (const line of lines) {
        this.viewer.getRenderer().scene.remove(line)
      }
    }
    this.rvsLines.clear()
    this.viewer.requestRender(UpdateFlags.RENDER_RESET | UpdateFlags.SHADOWS)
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
    this.viewer.requestRender(UpdateFlags.RENDER_RESET | UpdateFlags.SHADOWS)
  }

  public getResetObject() {
    const _res = []
    this.transformChangeObjList.forEach((item, index) => {
      _res.push({
        objectId: item.objectId,
        translation: item.batchObject.translation.clone(),
        groupId: item.groupId
      })
    })
    return _res
  }

  public clearResetObject() {
    this.transformChangeObjList = []
  }

  public setObjectPosition(objList?: any[]) {
    if (!objList) return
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
          this.transformChangeObjList.push({
            batchObject,
            objectId: node.model.id,
            groupId: node.model.id,
            rvs
          })
        })
      })
    })
    this.viewer.requestRender()
  }

<<<<<<< HEAD
=======
  public selectObjects(ids: Array<string>, multiSelect = false) {
    super.selectObjects(ids, multiSelect)
    this.updateGizmo(ids.length ? true : false)
  }

  protected onObjectClicked(selection: SelectionEvent) {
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
              this.selectionRvs[k].movePosition = offset
            }
          }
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

  private creatBox(box: Box3) {
    const center = box.getCenter(new Vector3())
    const size = new Vector3()
    box.getSize(size)
    const geometry = new BoxGeometry(size.x, size.y, size.z)
    const cube = new Mesh(geometry, this.material)
    cube.position.copy(center)
    this.viewer.getRenderer().scene.add(cube)
    cube.layers.set(ObjectLayers.PROPS)
    return cube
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
      //   if (!this.objClones.has(k)) {
      //     const cube = this.creatBox(batchObject.aabb)
      //     this.objClones.set(k, cube)
      //   }
      box.union(batchObject.aabb)
    }
    this.selectBoxUnion = box
    const center = box.getCenter(new Vector3())
    this.dummyAnchor.position.copy(center)
    if (attach) this.transformControls.attach(this.dummyAnchor)
    else {
      this.transformControls.detach()
    }
    this.viewer.requestRender()
    // if (this.objClones.size > 2) {
    //   const cube1 = this.objClones.values().next().value
    //   const cbue2 = [...this.objClones][this.objClones.size - 1][1]
    //   const cube1box = new Box3()
    //   cube1box.setFromObject(cube1)
    //   const faces1 = this.getBoxFacesFromBox3(cube1box)
    //   const cube2box = new Box3()
    //   cube2box.setFromObject(cbue2)
    //   const faces2 = this.getBoxFacesFromBox3(cube2box)
    //   const facesBE = this.getBoxClosestFace(faces1, faces2)
    //   for (let index = 0; index < facesBE.faceBegin.length; index++) {
    //     const start = facesBE.faceBegin[index]
    //     const end = facesBE.faceEnd[index]
    //     const geometry = new BufferGeometry().setFromPoints([start, end])
    //     const line = new Line(geometry, this.lineMaterial)
    //     line.computeLineDistances()
    //     this.viewer.getRenderer().scene.add(line)
    //     line.layers.set(ObjectLayers.PROPS)
    //   }
    // }
  }

>>>>>>> e3da5b59 (update：全景测试  以及修改bug)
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
