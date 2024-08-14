import {
  Vector3,
  BufferAttribute,
  BufferGeometry,
  Line,
  LineBasicMaterial,
  PointsMaterial,
  Points
} from 'three'
import { Extension } from './core-extensions/Extension'
import { UpdateFlags } from '../..'
import { IViewer, ObjectLayers } from '../../IViewer'
import { mean } from 'lodash-es'

export class ExplodeExtension extends Extension {
  private explodeTime = -1
  private explodeRange = 0

  public onEarlyUpdate() {
    if (this.explodeTime > -1) {
      this.explode(this.explodeTime, this.explodeRange)
      this.explodeTime = -1
    }
  }
  public setExplode(time: number) {
    const size = this.viewer.World.worldSize
    this.explodeTime = time
    this.explodeRange = Math.sqrt(size.x * size.x + size.y * size.y + size.z * size.z)
  }

  private explode(time: number, range: number) {
    const objects = this.viewer.getRenderer().getObjects()
    const vecBuff = new Vector3()
    // for (let i = 0; i < objects.length; i++) {
    //   const center = objects[i].aabb.getCenter(vecBuff)
    //   const dir = center.sub(this.viewer.World.worldOrigin)
    //   dir.normalize().multiplyScalar(time * range)

    //   objects[i].transformTRS(dir, undefined, undefined, undefined)
    // }
    console.log(time)

    for (let i = 0; i < objects.length; i++) {
      const center = objects[i].aabb.getCenter(vecBuff)
      const dir = center.sub(this.viewer.World.worldOrigin)

      const _v3 = new Vector3(dir.x * time, 0, 0)

      objects[i].transformTRS(_v3, undefined, undefined, undefined)

      //   const point = []
      //   point.push(center)
      //   point.push(_v3)

      //   const geometry = new BufferGeometry().setFromPoints(point)
      //   const material = new LineBasicMaterial({ color: 0x0000ff })
      //   const line = new Line(geometry, material)

      //   this.viewer.getRenderer().scene.add(line)
      //   line.layers.set(ObjectLayers.PROPS)

      //   const point = []
      //   point.push(dir)
      //   const geometry = new BufferGeometry().setFromPoints(point)
      //   geometry.center()
      //   const material = new PointsMaterial({ color: 0xff0000, size: 0.1 })
      //   const mesh = new Points(geometry, material)
      //   this.viewer.getRenderer().scene.add(mesh)
      //   mesh.layers.set(ObjectLayers.PROPS)
    }
    this.viewer.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
  }
}
