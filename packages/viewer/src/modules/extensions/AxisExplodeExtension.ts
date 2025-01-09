/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-12-11 15:59:21
 * @lastTime : 2024-12-11 15:59:35
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/AxisExplodeExtension.ts
 */
/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-07-30 16:34:29
 * @lastTime : 2024-08-06 10:12:15
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/AxisExplodeExtension.ts
 */
import { Vector3 } from 'three'
import { Extension } from './extensions/Extension.js'
import { UpdateFlags } from '../../IViewer.js'

export class AxisExplodeExtension extends Extension {
  private axisExplodeTime = -1
  public explodeDriection = 'x'

  public onEarlyUpdate() {
    if (this.axisExplodeTime > -1) {
      this.axisExplode(this.axisExplodeTime, [])
      this.axisExplodeTime = -1
    }
  }

  public setAxisExplode(time: number) {
    this.axisExplodeTime = time
  }

  public setExplodeDriection(type: string) {
    this.explodeDriection = type
    this.axisExplode(this.axisExplodeTime, [])
  }

  private axisExplode(time: number, objectIds: string[]) {
    let _objects
    if (objectIds && objectIds.length > 0) {
      objectIds.forEach((id) => {
        const nodes = this.viewer.getWorldTree().findId(id)

        const rvs = this.viewer
          .getWorldTree()
          .getRenderTree()
          .getRenderViewsForNode(nodes, nodes)

        /** Get the batch objects which we'll animate */
        _objects = rvs.map((rv) => {
          return this.viewer.getRenderer().getObject(rv)
        })

        _objects = _objects.filter((obj) => obj)
      })
    }
    _objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    for (let i = 0; i < _objects.length; i++) {
      const center = _objects[i].aabb.getCenter(vecBuff)
      const dir = center.sub(this.viewer.World.worldOrigin)

      let _v3
      switch (this.explodeDriection) {
        case 'x':
          _v3 = new Vector3(dir.x * time, 0, 0)
          break
        case 'y':
          _v3 = new Vector3(0, dir.y * time, 0)
          break
        case 'z':
          _v3 = new Vector3(0, 0, dir.z * time)
          break
      }

      _objects[i].transformTRS(_v3, undefined, undefined, undefined)
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }
}
