import { Vector3 } from 'three'
import { Extension } from './core-extensions/Extension'
import { UpdateFlags } from '../..'

export class ExplodeExtension extends Extension {
  private explodeTime = -1
  private axisExplodeTime = -1
  private explodeRange = 0
  private explodeType = 'x'

  public onEarlyUpdate() {
    if (this.explodeTime > -1) {
      this.axisExplode(this.explodeTime)
      this.explode(this.explodeTime, this.explodeRange)
      this.explodeTime = -1
    }
    if (this.axisExplodeTime > -1) {
      this.axisExplode(this.explodeTime)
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

  private axisExplode(time: number) {
    const objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    for (let i = 0; i < objects.length; i++) {
      const center = objects[i].aabb.getCenter(vecBuff)
      const dir = center.sub(this.viewer.World.worldOrigin)
      let newV3
      switch (this.explodeType) {
        case 'x':
          newV3 = new Vector3(dir.x * time, 0, 0)
          break
        case 'y':
          newV3 = new Vector3(0, dir.y * time, 0)
          break
        case 'z':
          newV3 = new Vector3(0, 0, dir.z * time)
          break
        default:
          break
      }

      objects[i].transformTRS(newV3, undefined, undefined, undefined)
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }
}
