/*
 * @description :
 * @author : Chi11ax
 * @date : 2023-12-11 11:14:34
 * @lastTime : 2024-08-02 17:08:20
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
  MeshBasicMaterial,
  LineBasicMaterial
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
    // console.log(this.decomposeObject)
    this.animations = []
    this.decomposeObject.forEach((item) => {
      item.transformTRS(new Vector3(), undefined, undefined, undefined)
    })
    this.decomposeObject = []
    this.viewer.requestRender()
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
  public run(ids: any) {
    let _list = []

    console.log(ids)

    const group = ids
    const beforeUnibox: Box3 = new Box3()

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
          beforeUnibox.union(obj.aabb)
          const v3 = new Vector3()
          unionBox.getSize(v3)
          _list = [..._list, { size: v3, object: obj, unionBox, category }]
        })
      }
    }
    const beforeV3 = new Vector3()
    const originV3 = new Vector3()
    beforeUnibox.getSize(beforeV3)
    beforeUnibox.getCenter(originV3)

    // TODO: 装箱后重新排序  张洋看这里
    const { items: packList, frames: frames, greatFrame } = categoryPack(_list)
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
      mesh.position.set(
        item.x - greatFrame.width / 2 + originV3.x,
        item.y - greatFrame.height / 2 + originV3.y,
        originV3.z
      )
      const box = new Box3().setFromObject(mesh)
      // .expandByVector(new Vector3(1.2, 1.2, 0))
      const boxHelper = new Box3Helper(box, new Color(0x047efb))
      boxHelper.layers.set(ObjectLayers.PROPS)
      this.viewer.getRenderer().scene.add(boxHelper)
      this.frameList.push(boxHelper)

      ftloader.load('/fonts/PingFang_SC_Regular.json', (font) => {
        const txtGeo = new TextGeometry(item.category, { ...opts, font })
        const textMesh = new Mesh(txtGeo, new MeshBasicMaterial({ color: '#047efb' }))
        const box = new Box3().setFromObject(textMesh)
        const size = new Vector3()
        box.getSize(size)
        txtGeo.computeBoundingBox()
        const scale = item.width / size.x > 1 ? 1 : item.width / size.x
        textMesh.scale.set(scale, scale, scale)
        textMesh.position.set(
          item.x + item.width / 2 - greatFrame.width / 2 + originV3.x,
          item.y - item.height / 2 - 1 - greatFrame.height / 2 + originV3.y,
          originV3.z
        )
        textMesh.rotation.set(0, 0, Math.PI)
        textMesh.layers.set(ObjectLayers.PROPS)

        const textBox = new Box3()
        textBox.setFromObject(textMesh)
        const textSize = new Vector3()
        box.getSize(textSize)
        // const boxHelper = new Box3Helper(txtGeo.boundingBox)
        // boxHelper.material = new LineBasicMaterial({
        //   color: 0x0a66ff,
        //   opacity: 0.4
        // })
        // boxHelper.layers.set(ObjectLayers.PROPS)
        // this.viewer.getRenderer().scene.add(boxHelper)

        this.viewer.getRenderer().scene.add(textMesh)
        this.frameList.push(textMesh)
      })
    })

    packList.forEach((item: any) => {
      /** Compute end position for all batch objects */
      const pos = new Vector3()
      const origin = item.item.unionBox.getCenter(new Vector3())
      pos.sub(origin)
      const size = new Vector3()
      item.item.unionBox.getSize(size)
      /** Add animation */
      this.decomposeObject.push(item.item.object)
      this.animations.push({
        target: item.item.object,
        start: new Vector3(),
        //   end: new Vector3(pos.x, pos.y, 0),
        end: new Vector3(
          item.target.x + pos.x - greatFrame.width / 2 + originV3.x,
          item.target.y + pos.y - greatFrame.height / 2 + originV3.y,
          pos.z + originV3.z + size.z / 2
        ),
        current: new Vector3(),
        time: 0
      })

      //给每个构件加上保包围框
      //   setTimeout(() => {
      //     /** Compute the end position bounds for each object */
      //     const box = new Box3().copy(item.item.object.aabb)
      //     const boxHelper = new Box3Helper(box, new Color(0xff0000))
      //     boxHelper.layers.set(ObjectLayers.PROPS)

      //     /** Add the BoxHelper to the scene */
      //     this.viewer.getRenderer().scene.add(boxHelper)
      //     box.applyMatrix4(new Matrix4().makeTranslation(0, 0, 0))
      //   }, 4000)
    })
  }

  public decompose(objectIds: string[]) {
    const allNodes: any[] = []
    objectIds.forEach((item) => {
      const nodes: any = this.WTI.findId(item.id)

      if (!nodes || nodes.length <= 0) return
      //   allNodes = [...allNodes, ...nodes]
      allNodes.push({ node: nodes, category: item.category })
    })

    // console.log(allNodes)
    this.run(allNodes)
  }

  /** Simple utility easing function */
  private easeInOutQuint(x: number): number {
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2
  }
}
