/*
 * @description :
 * @author : Chi11ax
 * @date : 2023-11-27 09:16:03
 * @lastTime : 2024-08-17 14:12:28
 * @LastAuthor : Do not edit
 * @文件路径 : /lib/viewer/composables/ExtendedSelection.ts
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
  Mesh,
  BoxGeometry,
  MeshBasicMaterial
} from 'three'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'
import { transformList } from './transform'
export class ExtendedSelection extends SelectionExtension {
  /** This object will recieve the TransformControls translation */
  private dummyAnchor: Object3D = new Object3D()
  /** Stock three.js gizmo */
  private transformControls: TransformControls = null
  private isOpenDummyAnchor = false

  protected transformChangeObjList: any[] = []

  private objClones = new Map()

  public clickEventBool = true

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
    }

    this.isOpenDummyAnchor = visible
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
    this.objClones.clear()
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

    this.dummyAnchor.position.copy(center)
    if (attach) this.transformControls.attach(this.dummyAnchor)
    else {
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

      //   console.log(anchorPos)

      batchObject.transformTRS(anchorPos, undefined, undefined, undefined)
    }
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
}
