import Stats from 'three/examples/jsm/libs/stats.module.js'
import * as THREE from 'three'
import EventEmitter from './EventEmitter'

import { Clock, Texture } from 'three'
import { Assets } from './Assets'
import { Optional } from '../helpers/typeHelper'
import {
  DefaultViewerParams,
  IViewer,
  SpeckleView,
  SunLightConfiguration,
  UpdateFlags,
  ViewerEvent,
  ViewerParams
} from '../IViewer'
import { World } from './World'
import { TreeNode, WorldTree } from './tree/WorldTree'
import SpeckleRenderer from './SpeckleRenderer'
import { PropertyInfo, PropertyManager } from './filtering/PropertyManager'
import { DataTree, DataTreeBuilder } from './tree/DataTree'
import Logger from 'js-logger'
import { Query, QueryArgsResultMap, QueryResult } from './queries/Query'
import { Queries } from './queries/Queries'
import { Utils } from './Utils'
import { Extension } from './extensions/core-extensions/Extension'
import { ICameraProvider, IProvider } from './extensions/core-extensions/Providers'
import Input from './input/Input'
import { CameraController } from './extensions/core-extensions/CameraController'
import { SpeckleType } from './loaders/GeometryConverter'
import { Loader } from './loaders/Loader'

export class Viewer extends EventEmitter implements IViewer {
  /** Container and optional stats element */
  protected container: HTMLElement
  protected stats: Optional<Stats>

  public renderIndex = 0

  /** Viewer params used at init time */
  protected startupParams: ViewerParams

  /** Viewer components */
  protected tree: WorldTree = new WorldTree()
  protected world: World = new World()
  public static Assets: Assets
  public speckleRenderer: SpeckleRenderer
  protected propertyManager: PropertyManager

  /** Misc members */
  protected inProgressOperations: number
  protected clock: Clock
  protected loaders: { [id: string]: Loader } = {}

  protected extensions: {
    [id: string]: Extension | IProvider
  } = {}

  /** various utils/helpers */
  protected utils: Utils
  /** Gets the World object. Currently it's used for info mostly */
  public get World(): World {
    return this.world
  }

  public getFaceLength() {
    const _scene = this.speckleRenderer.scene
    const _length = this.countGeometryFaces(_scene)
    return _length
  }

  public countGeometryFaces(object) {
    debugger
    let faceCount = 0

    if (object instanceof THREE.Mesh && object.geometry !== undefined) {
      // 如果对象是网格并且包含几何体信息
      const geometry = object.geometry
      if (geometry instanceof THREE.BufferGeometry) {
        const index = geometry.index
        if (index !== null) {
          faceCount += index.count / 3
        } else {
          faceCount += geometry.attributes.position.array.length / 9
        }
      } else {
        faceCount += geometry.faces.length
      }
    }
    for (let i = 0; i < object.children.length; ++i) {
      faceCount += this.countGeometryFaces(object.children[i])
    }
    return faceCount
  }

  //   TODO : 统计场景内模型的表面积
  public getAllObjectArea() {
    const _scene = this.speckleRenderer.scene
    // 创建一个变量来存储总表面积
    let totalArea = 0

    // 遍历场景中的每个对象
    _scene.traverse((object) => {
      // 判断当前对象是否为Mesh类型（包括Geometry、BufferGeometry等）
      if (object instanceof THREE.Mesh && object.geometry !== undefined) {
        // 根据不同的几何体类型进行处理
        if (object.geometry.type === 'Geometry') {
          for (let i = 0; i < object.geometry.faces.length; i++) {
            const face = object.geometry.faces[i]
            totalArea += this.calculateTriangleArea(
              object.geometry.vertices[face.a],
              object.geometry.vertices[face.b],
              object.geometry.vertices[face.c]
            )
          }
        } else if (object.geometry.type === 'BufferGeometry') {
          const positionAttribute = object.geometry.attributes.position
          let indexArray = null
          if (object.geometry.index !== null) {
            indexArray = object.geometry.index.array
          } else {
            indexArray = new Uint32Array(positionAttribute.count)
            for (let i = 0; i < indexArray.length; i++) {
              indexArray[i] = i
            }
          }
          for (let i = 0; i < indexArray.length; i += 3) {
            const aIndex = indexArray[i + 0]
            const bIndex = indexArray[i + 1]
            const cIndex = indexArray[i + 2]
            const aPosition = new THREE.Vector3()
            const bPosition = new THREE.Vector3()
            const cPosition = new THREE.Vector3()
            aPosition
              .fromBufferAttribute(positionAttribute, aIndex)
              .applyMatrix4(object.matrixWorld)
            bPosition
              .fromBufferAttribute(positionAttribute, bIndex)
              .applyMatrix4(object.matrixWorld)
            cPosition
              .fromBufferAttribute(positionAttribute, cIndex)
              .applyMatrix4(object.matrixWorld)
            totalArea += this.calculateTriangleArea(aPosition, bPosition, cPosition)
          }
        }
      }
    })
    return totalArea
  }

  public calculateTriangleArea(a, b, c) {
    const v1 = new THREE.Triangle(a, b, c)
    return v1.getArea()
  }

  public get Utils(): Utils {
    if (!this.utils) {
      this.utils = {
        screenToNDC: this.speckleRenderer.screenToNDC.bind(this.speckleRenderer),
        NDCToScreen: this.speckleRenderer.NDCToScreen.bind(this.speckleRenderer)
      }
    }
    return this.utils
  }

  public get input(): Input {
    return this.speckleRenderer.input
  }

  public createExtension<T extends Extension>(
    type: new (viewer: IViewer, ...args) => T
  ): T {
    const providersToInject = type.prototype.inject
    const providers = []
    Object.values(this.extensions).forEach((extension: IProvider) => {
      const provides = extension.provide
      if (provides && providersToInject.includes(provides)) providers.push(extension)
    })
    const extension = new type(this, ...providers)
    /** Temporary until we implement proper providing for core */
    if (ICameraProvider.isCameraProvider(extension)) {
      this.speckleRenderer.cameraProvider = extension
    }
    this.extensions[type.name] = extension
    return extension
  }

  public getExtension<T extends Extension | IProvider>(
    type: new (viewer: IViewer, ...args) => T
  ): T {
    const getConstructorChain = (obj) => {
      const cs = []
      let pt = obj
      do {
        if ((pt = Object.getPrototypeOf(pt))) cs.push(pt.constructor || null)
      } while (pt !== null)
      return cs.map(function (c) {
        return c ? c.toString().split(/\s|\(/)[1] : null
      })
    }
    if (this.extensions[type.name]) return this.extensions[type.name] as T
    else {
      for (const k in this.extensions) {
        const prototypeChain = getConstructorChain(this.extensions[k])
        if (prototypeChain.includes(type.name)) {
          return this.extensions[k] as T
        }
      }
    }
  }

  public constructor(
    container: HTMLElement,
    params: ViewerParams = DefaultViewerParams
  ) {
    super()
    Logger.useDefaults()
    Logger.setLevel(params.verbose ? Logger.TRACE : Logger.ERROR)

    this.container = container || document.getElementById('renderer')
    if (params.showStats) {
      const _div = document.createElement('div')
      _div.id = 'stats'
      _div.style.position = 'absolute' // Mad CSS skills
      _div.style.bottom = '0'
      _div.style.left = '0'
      this.stats = Stats()
      this.container.prepend(_div)
      this.stats.dom.style.position = 'relative' // Mad CSS skills
      //   _div.append(this.stats.dom)
    }
    this.loaders = {}
    this.startupParams = params
    this.clock = new Clock()
    this.inProgressOperations = 0

    this.speckleRenderer = new SpeckleRenderer(this)
    this.speckleRenderer.create(this.container)
    window.addEventListener('resize', this.resize.bind(this), false)

    new Assets()
    this.propertyManager = new PropertyManager()

    this.frame()
    this.resize()

    this.on(ViewerEvent.LoadCancelled, (url: string) => {
      Logger.warn(`Cancelled load for ${url}`)
    })
  }

  public getContainer() {
    return this.container
  }

  public getRenderer() {
    return this.speckleRenderer
  }

  public resize() {
    const width = this.container.offsetWidth
    const height = this.container.offsetHeight
    this.speckleRenderer.resize(width, height)
    Object.values(this.extensions).forEach((value: Extension) => {
      value.onResize()
    })
  }

  public requestRender(flags: number = UpdateFlags.RENDER) {
    if (flags & UpdateFlags.RENDER) {
      this.speckleRenderer.needsRender = true
      this.speckleRenderer.resetPipeline()
    }
    if (flags & UpdateFlags.SHADOWS) {
      this.speckleRenderer.shadowMapNeedsUpdate = true
    }
  }

  private frame() {
    this.update()
    this.render()
  }

  private update() {
    const delta = this.clock.getDelta()
    const extensions = Object.values(this.extensions)
    extensions.forEach((ext: Extension) => {
      ext.onEarlyUpdate(delta)
    })
    this.speckleRenderer.update(delta)
    extensions.forEach((ext: Extension) => {
      ext.onLateUpdate(delta)
    })
    this.renderIndex++
    this.stats?.update()
    requestAnimationFrame(this.frame.bind(this))
  }

  private render() {
    if (this.renderIndex % 2 === 1) return
    this.speckleRenderer.render()
    Object.values(this.extensions).forEach((ext: Extension) => {
      ext.onRender()
    })
  }

  public async init(): Promise<void> {
    if (this.startupParams.environmentSrc) {
      Assets.getEnvironment(
        this.startupParams.environmentSrc,
        this.speckleRenderer.renderer
      )
        .then((value: Texture) => {
          this.speckleRenderer.indirectIBL = value
        })
        .catch((reason) => {
          Logger.error(reason)
          Logger.error('Fallback to null environment!')
        })
    }
  }

  public on(eventType: ViewerEvent, listener: (arg) => void): void {
    super.on(eventType, listener)
  }

  public getObjectProperties(
    resourceURL: string = null,
    bypassCache = true
  ): Promise<PropertyInfo[]> {
    return this.propertyManager.getProperties(this.tree, resourceURL, bypassCache)
  }

  public getDataTree(): DataTree {
    debugger
    return DataTreeBuilder.build(this.tree)
  }

  public getWorldTree(): WorldTree {
    return this.tree
  }

  public query<T extends Query>(query: T): QueryArgsResultMap[T['operation']] {
    if (Queries.isPointQuery(query)) {
      Queries.DefaultPointQuerySolver.setContext(this.speckleRenderer)
      return Queries.DefaultPointQuerySolver.solve(query)
    }
    if (Queries.isIntersectionQuery(query)) {
      Queries.DefaultIntersectionQuerySolver.setContext(this.speckleRenderer)
      return Queries.DefaultIntersectionQuerySolver.solve(query)
    }
  }

  public queryAsync(query: Query): Promise<QueryResult> {
    //TO DO
    query
    return null
  }

  public setLightConfiguration(config: SunLightConfiguration): void {
    this.speckleRenderer.setSunLightConfiguration(config)
  }

  public getViews(): SpeckleView[] {
    return this.tree
      .findAll((node: TreeNode) => {
        return node.model.renderView?.speckleType === SpeckleType.View3D
      })
      .map((v) => {
        return {
          name: v.model.raw.applicationId,
          id: v.model.id,
          view: v.model.raw
        } as SpeckleView
      })
  }

  public screenshot(): Promise<string> {
    return new Promise((resolve) => {
      // const sectionBoxVisible = this.sectionBox.display.visible
      // if (sectionBoxVisible) {
      //   this.sectionBox.displayOff()
      // }
      const screenshot = this.speckleRenderer.renderer.domElement.toDataURL('image/png')
      // if (sectionBoxVisible) {
      //   this.sectionBox.displayOn()
      // }
      resolve(screenshot)
    })
  }

  /**
   * OBJECT LOADING/UNLOADING
   */

  public async loadObject(loader: Loader, zoomToObject = true) {
    if (++this.inProgressOperations === 1)
      (this as EventEmitter).emit(ViewerEvent.Busy, true)

    this.loaders[loader.resource] = loader
    const treeBuilt = await loader.load()

    if (treeBuilt) {
      const t0 = performance.now()
      for await (const step of this.speckleRenderer.addRenderTree(loader.resource)) {
        step
        if (zoomToObject) {
          const extension = this.getExtension(CameraController)
          if (extension) {
            extension.setCameraView([], false)
            this.speckleRenderer.pipeline.render()
          }
        }
      }
      Logger.log(this.getRenderer().renderingStats)
      Logger.log('ASYNC batch build time -> ', performance.now() - t0)
      this.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
      this.speckleRenderer.resetPipeline()
      this.emit(ViewerEvent.LoadComplete, loader.resource)
    }

    this.loaders[loader.resource].dispose()
    delete this.loaders[loader.resource]
    if (--this.inProgressOperations === 0)
      (this as EventEmitter).emit(ViewerEvent.Busy, false)
  }

  public async cancelLoad(resource: string, unload = false) {
    this.loaders[resource].cancel()
    this.tree.getRenderTree(resource).cancelBuild(resource)
    this.speckleRenderer.cancelRenderTree(resource)
    if (unload) {
      await this.unloadObject(resource)
    } else {
      if (--this.inProgressOperations === 0)
        (this as EventEmitter).emit(ViewerEvent.Busy, false)
    }
  }

  public async unloadObject(resource: string) {
    try {
      if (++this.inProgressOperations === 1)
        (this as EventEmitter).emit(ViewerEvent.Busy, true)
      if (this.tree.findSubtree(resource)) {
        delete this.loaders[resource]
        this.speckleRenderer.removeRenderTree(resource)
        this.tree.getRenderTree(resource).purge()
        this.tree.purge(resource)
        this.requestRender(UpdateFlags.RENDER | UpdateFlags.SHADOWS)
      }
    } finally {
      if (--this.inProgressOperations === 0) {
        ;(this as EventEmitter).emit(ViewerEvent.Busy, false)
        Logger.warn(`Removed subtree ${resource}`)
        ;(this as EventEmitter).emit(ViewerEvent.UnloadComplete, resource)
      }
    }
  }

  public async unloadAll() {
    try {
      if (++this.inProgressOperations === 1)
        (this as EventEmitter).emit(ViewerEvent.Busy, true)
      for (const key of Object.keys(this.loaders)) {
        delete this.loaders[key]
      }
      this.tree.root.children.forEach((node) => {
        this.speckleRenderer.removeRenderTree(node.model.id)
        this.tree.getRenderTree().purge()
      })

      this.tree.purge()
    } finally {
      if (--this.inProgressOperations === 0) {
        ;(this as EventEmitter).emit(ViewerEvent.Busy, false)
        Logger.warn(`Removed all subtrees`)
        ;(this as EventEmitter).emit(ViewerEvent.UnloadAllComplete)
      }
    }
  }

  public dispose() {
    // TODO: currently it's easier to simply refresh the page :)
  }
}
