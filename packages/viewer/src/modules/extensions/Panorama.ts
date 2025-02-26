/*
 * @description :
 * @author : Chi11ax
 * @date : 2025-02-10 15:51:06
 * @lastTime : 2025-02-11 10:29:29
 * @LastAuthor : Do not edit
 * @文件路径 : /src/modules/extensions/Panorama.ts
 */
import { Extension } from './core-extensions/Extension'
import { IViewer, ObjectLayers, SelectionEvent, ViewerEvent } from '../../IViewer'
import { SphereGeometry, Vector3, BoxGeometry, MeshBasicMaterial, Mesh } from 'three'
import { Assets } from '../Assets'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import defaultGradient from '../../assets/gradient.png'

import room from '../../assets/hotel_room_4k.png'

export class Panorama extends Extension {
  constructor(viewer: IViewer) {
    super(viewer)
    this.init()
  }
  public async init() {
    // const _asset = await Assets.getTexture(room)
    // console.log(_asset)
    // console.log(room)
    // const geometry = new SphereGeometry(500, 60, 40) // 半径 500，60 段宽度，40 段高度
    // geometry.scale(-1, 1, 1) // 反向缩放球体，使其内表面可见
    // const _asset = await Assets.getTexture(room)
    // // console.log(_asset)
    // const texture = new EXRLoader().load(
    //   'https://cdn.polyhaven.com/asset_img/thumbs/hotel_room.png?format=png',
    //   () => {
    //     1
    //   }
    // )
    // const material = new MeshBasicMaterial({ map: _asset })
    // const sphere = new Mesh(geometry, material)
    // this.viewer.getRenderer().scene.add(sphere)
    // sphere.layers.set(ObjectLayers.STREAM_CONTENT)
  }
}
