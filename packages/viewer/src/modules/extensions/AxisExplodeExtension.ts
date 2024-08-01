/*
 * @description :
 * @author : Chi11ax
 * @date : 2024-07-30 16:34:29
 * @lastTime : 2024-07-30 16:36:25
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/AxisExplodeExtension.ts
 */
import { Vector3 } from 'three'
import { Extension } from './core-extensions/Extension'
import { UpdateFlags } from '../..'

export class AxisExplodeExtension extends Extension {
  private explodeTime = -1
  private axisExplodeTime = -1
  private explodeRange = 0

  public onEarlyUpdate() {
    if (this.explodeTime > -1) {
      this.axisExplode(this.explodeTime, this.explodeRange)
      this.explodeTime = -1
    }
    if (this.axisExplodeTime > -1) {
      this.axisExplode(this.explodeTime, this.explodeRange)
      this.axisExplodeTime = -1
    }
  }
  public setExplode(time: number) {
    const size = this.viewer.World.worldSize
    this.explodeTime = time
    this.explodeRange = Math.sqrt(size.x * size.x + size.y * size.y + size.z * size.z)
  }

  public setAxisExplode(time: number) {
    const size = this.viewer.World.worldSize
    this.axisExplodeTime = time
    this.explodeRange = Math.sqrt(size.x * size.x + size.y * size.y + size.z * size.z)
  }

  private explode(time: number, range: number) {
    const objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    for (let i = 0; i < objects.length; i++) {
      const center = objects[i].aabb.getCenter(vecBuff)
      const dir = center.sub(this.viewer.World.worldOrigin)
      dir.normalize().multiplyScalar(time * range)

      objects[i].transformTRS(dir, undefined, undefined, undefined)
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }

  private axisExplode(time: number, range: number) {
    const objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    for (let i = 0; i < objects.length; i++) {
      const center = objects[i].aabb.getCenter(vecBuff)
      const dir = center.sub(this.viewer.World.worldOrigin)

      objects[i].transformTRS(
        // new Vector3(dir.x * time, 0, 0),
        new Vector3(0, dir.y * time, 0),
        // new Vector3(0, 0, dir.z * time),
        undefined,
        undefined,
        undefined
      )
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }
}
