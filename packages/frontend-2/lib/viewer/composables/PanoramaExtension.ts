/*
 * @description :
 * @author : Chi11ax
 * @date : 2025-02-11 10:54:26
 * @lastTime : 2025-02-24 11:00:50
 * @LastAuthor : Do not edit
 * @文件路径 : /lib/viewer/composables/PanoramaExtension.ts
 */

import { Extension, IViewer, ObjectLayers } from '@speckle/viewer'
import { SphereGeometry, MeshBasicMaterial, Mesh } from 'three'
import { AssetType, Assets } from '@speckle/viewer'
import room from '@/assets/panorama/hotel_room_4k.exr'

export class PanoramaExtension extends Extension {
  constructor(viewer: IViewer) {
    super(viewer)
    this.init()
  }
  public async init() {
    const _asset = await Assets.getTexture({
      src: room,
      type: AssetType.TEXTURE_EXR,
      id: ''
    })
    const geometry = new SphereGeometry(10, 100, 100)
    geometry.scale(-1, 1, 1)
    const material = new MeshBasicMaterial({ map: _asset })
    const sphere = new Mesh(geometry, material)
    sphere.rotateX(Math.PI / 2)
    this.viewer.getRenderer().scene.add(sphere)
    sphere.layers.set(ObjectLayers.PROPS)
  }
}
