/*
 * @description :
 * @author : Chi11ax
 * @date : 2023-12-11 11:14:34
 * @lastTime : 2024-03-15 09:38:38
 * @LastAuthor : Do not edit
 * @文件路径 : /lib/viewer/composables/Categorize.ts
 */
import { Vector3 } from '@speckle/viewer'
import { BatchObject } from '@speckle/viewer'
import { ObjectLayers } from '@speckle/viewer'
import { SpeckleTextMaterial } from '@speckle/viewer'
import { SpeckleText } from '@speckle/viewer'
import { Box3 } from '@speckle/viewer'
import { Extension, IViewer, TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'

import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader'
import fonts from 'three/examples/fonts/helvetiker_regular.typeface.json'
import {
  Vector2,
  Box3Helper,
  Color,
  Matrix4,
  BoxGeometry,
  Mesh,
  MeshBasicMaterial
} from 'three'
import { rectpack, categoryPack } from '~~/lib/common/helpers/rectPack'

/** Simple animation data interface */
interface Animation {
  target: BatchObject
  start: Vector3
  end: Vector3
  current: Vector3
  time: number
}

export class Categorize extends Extension {
  /** We'll store our animations here */
  private animations: Animation[] = []
  public frameList: any[] = []
  public decomposeObject: BatchObject[] | [] = []
  /** Animation params */
  private readonly animTimeScale: number = 0.25
  private readonly animRadius: number = 80
  public WTI: any

  public constructor(viewer: IViewer) {
    super(viewer)
    this.WTI = this.viewer.getWorldTree()
  }

  public compose() {
    this.frameList.forEach((item) => {
      this.viewer.getRenderer().scene.remove(item)
    })
    this.frameList = []
    console.log(this.decomposeObject)
    this.animations = []
    this.decomposeObject.forEach((item) => {
      item.transformTRS(new Vector3(), undefined, undefined, undefined)
    })
    this.decomposeObject = []
  }

  /** We're tying in to the viewer core's frame event */
  public onLateUpdate(deltaTime: number) {
    if (!this.animations.length) return

    let animCount = 0
    for (let k = 0; k < this.animations.length; k++) {
      /** Animation finished, no need to update it */
      if (this.animations[k].time === 1) {
        continue
      }
      /** Compute the next animation time value */
      const t = this.animations[k].time + deltaTime * this.animTimeScale
      /** Clamp it to 1 */
      this.animations[k].time = Math.min(t, 1)
      /** Compute current position value based on animation time */
      const value = new Vector3().copy(this.animations[k].start).lerp(
        this.animations[k].end,
        this.easeInOutQuint(this.animations[k].time) // Added easing
      )
      /** Apply the translation */
      this.animations[k].target.transformTRS(
        value.sub(this.animations[k].current),
        undefined,
        undefined,
        undefined
      )
      animCount++
    }

    /** If any animations updated, request a render */
    if (animCount) this.viewer.requestRender()
  }

  public onRender() {
    // NOT IMPLEMENTED for this example
  }
  public onResize() {
    // NOT IMPLEMENTED for this example
  }

  /** Example's main function */
  public run(ids: string[]) {
    let _list = []

    const group = ids

    for (let k = 0; k < group.length; k++) {
      const nodes = group[k].node
      const category = group[k].category
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        /** Get the render views */
        const rvs = this.viewer
          .getWorldTree()
          .getRenderTree()
          .getRenderViewsForNode(node, node)

        /** Get the batch objects which we'll animate */
        let objects = rvs.map((rv: NodeRenderView) => {
          return this.viewer.getRenderer().getObject(rv)
        })

        objects = objects.filter((obj: BatchObject) => obj)

        /** Compute the union of all the batch objects bounds in the node */
        const unionBox: Box3 = new Box3()
        objects.forEach((obj: BatchObject) => {
          unionBox.union(obj.aabb)
          const v3 = new Vector3()
          unionBox.getSize(v3)
          _list = [..._list, { size: v3, object: obj, unionBox, category }]
        })
      }
    }

    console.log(_list)

    // TODO: 装箱后重新排序  张洋看这里
    const { items: packList, frames: frames } = categoryPack(_list)
    console.log(frames)

    const opts = {
      size: 6,
      height: 0.1,
      bevelSize: 3,
      bevelEnabled: false,
      steps: 7,
      font: '',
      bevelThickness: 1
    }

    const ftloader = new FontLoader()
    frames.forEach((item) => {
      const geometry = new BoxGeometry(item.width, item.height, 0)
      const material = new MeshBasicMaterial()
      const mesh = new Mesh(geometry, material)
      mesh.position.set(item.x, item.y, 0)
      const box = new Box3().setFromObject(mesh)
      // .expandByVector(new Vector3(1.2, 1.2, 0))
      const boxHelper = new Box3Helper(box, new Color(0x047efb))
      boxHelper.layers.set(ObjectLayers.PROPS)
      this.viewer.getRenderer().scene.add(boxHelper)
      this.frameList.push(boxHelper)

      ftloader.load('/fonts/PingFang_SC_Regular.json', (font) => {
        const txtGeo = new TextGeometry(item.category, { ...opts, font })
        const textMesh = new Mesh(txtGeo, new MeshBasicMaterial({ color: '#047efb' }))
        textMesh.position.set(item.x - item.width / 2, item.y + item.height / 2 + 1, 0)
        textMesh.layers.set(ObjectLayers.PROPS)
        this.viewer.getRenderer().scene.add(textMesh)
        this.frameList.push(textMesh)
      })
    })

    packList.forEach((item: any) => {
      /** Compute end position for all batch objects */
      const pos = new Vector3()
      const origin = item.item.unionBox.getCenter(new Vector3())

      pos.sub(origin)
      /** Add animation */
      this.decomposeObject.push(item.item.object)
      this.animations.push({
        target: item.item.object,
        start: new Vector3(),
        //   end: new Vector3(pos.x, pos.y, 0),
        end: new Vector3(item.target.x + pos.x, item.target.y + pos.y, 0),
        current: new Vector3(),
        time: 0
      })

      //给每个构件加上保包围框
      // setTimeout(() => {
      //   /** Compute the end position bounds for each object */
      //   const box = new Box3().copy(item.item.object.aabb)
      //   const boxHelper = new Box3Helper(box, new Color(0x047efb))
      //   boxHelper.layers.set(ObjectLayers.PROPS)

      //   /** Add the BoxHelper to the scene */
      //   this.viewer.getRenderer().scene.add(boxHelper)
      //   box.applyMatrix4(
      //     new Matrix4().makeTranslation(
      //       item.target.x + pos.x,
      //       item.target.y + pos.y,
      //       0
      //     )
      //   )
      //   /** Accumulate the object boxes into the category boxes */
      //   categoryBox.union(box)
      // }, 5000)
    })

    /** At this point, all objects have their end position computed
     *  We'll start on adding the category boxes and texts
     */
    // for (const k in this.categoryBoxes) {
    //   /** Expand the category box a bit */
    //   const box = new Box3()
    //     .copy(this.categoryBoxes[k])
    //     .expandByVector(new Vector3(1.2, 1.2, 0))
    //   /** Flatten the boxes, We basically want rectangles */
    //   const size = box.getSize(new Vector3())
    //   box.min.z = -size.z * 0.5
    //   box.max.z = -size.z * 0.5

    //   /** We'll be drawing the boxes using three's BoxHelpers */
    //   const boxHelper = new Box3Helper(box, new Color(0x047efb))
    //   /** Set the layers to PROPS, so that AO and interactions will ignore them */
    //   boxHelper.layers.set(ObjectLayers.PROPS)
    //   /** Add the BoxHelper to the scene */
    //   this.viewer.getRenderer().scene.add(boxHelper)
    // }
  }

  public decompose(objectIds: string[]) {
    const allNodes: any[] = []
    objectIds.forEach((item) => {
      const nodes: any = this.WTI.findId(item.id)

      if (!nodes || nodes.length <= 0) return
      //   allNodes = [...allNodes, ...nodes]
      allNodes.push({ node: nodes, category: item.category })
    })

    console.log(allNodes)
    this.run(allNodes)
  }

  /** Simple utility easing function */
  private easeInOutQuint(x: number): number {
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2
  }
}
