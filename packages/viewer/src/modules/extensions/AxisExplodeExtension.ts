/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-07-30 16:34:29
 * @lastTime : 2024-08-01 15:03:01
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/AxisExplodeExtension.ts
 */
import { Vector3 } from 'three'
import { Extension } from './core-extensions/Extension'
import { UpdateFlags } from '../..'

export class AxisExplodeExtension extends Extension {
  private axisExplodeTime = -1
  public explodeDriection = 'x'

  public onEarlyUpdate() {
    if (this.axisExplodeTime > -1) {
      this.axisExplode(this.axisExplodeTime)
      this.axisExplodeTime = -1
    }
  }

  public setAxisExplode(time: number) {
    this.axisExplodeTime = time
  }

  public setExplodeDriection(type: string) {
    this.explodeDriection = type
    this.axisExplode(this.axisExplodeTime)
  }

  private axisExplode(time: number) {
    const objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    for (let i = 0; i < objects.length; i++) {
      const center = objects[i].aabb.getCenter(vecBuff)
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

      objects[i].transformTRS(_v3, undefined, undefined, undefined)
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }
}
