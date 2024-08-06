/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { defineStore } from 'pinia'
import { APP_ID_KEY } from './keys'
import vjmap, { GeoPoint } from 'vjmap'
import { editDwg } from '~~/lib/auth/services/model'

export const defaultServiceUrl = window.location.origin + '/api/v1'
export const defaultAccessToken =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJJRCI6MiwiVXNlcm5hbWUiOiJhZG1pbjEiLCJOaWNrTmFtZSI6ImFkbWluMSIsIkF1dGhvcml0eUlkIjoiYWRtaW4iLCJCdWZmZXJUaW1lIjo4NjQwMCwiZXhwIjo0ODEzMjE0NjY1LCJpc3MiOiJ2am1hcCIsIm5iZiI6MTY1OTYxMzY2NX0.h4AVDu_zLdOzw69UEBt4p0hE0HTQSiKNGLANJpcLbVw'

// 如果已经私有化部署，用下面的地址，填入token; 再把router/index.ts中的createWebHashHistory('')改成createWebHashHistory('/_cloud');编译后放demo/cloud目录下面即可
//  export const defaultServiceUrl = location.protocol + "//" + location.hostname  + ":27660/api/v1";
//  export const defaultAccessToken = 'xxxxxx';

export interface ViewPortInfo {
  mapId: string
  version: string
  id: string
  name: string
  darkTheme: boolean
  imgSrc: string
  centerX: number
  centerY: number
  zoom: number
  bearing: number
  pitch: number
}

export interface AnnotataionInfo extends ViewPortInfo {
  pt1: GeoPoint
  pt2: GeoPoint
  width: number
  height: number
  svg: string
  json: string
}

const myLocalStorage: Storage = {
  //  localStorage 和 sessionStorage有5M左右的大小限制，如果保存过多会导致失败,这里重写下，导常捕捉下
  setItem(key, state) {
    try {
      return localStorage.setItem(key, state)
    } catch (error) {
      console.error(error)
    }
  },
  getItem(key) {
    return localStorage.getItem(key)
  },
  length: localStorage.length,
  clear(): void {
    localStorage.clear()
  },
  key(index: number): string | null {
    return localStorage.key(index)
  },
  removeItem(key: string): void {
    return localStorage.removeItem(key)
  }
}

export const useAppStore = defineStore(APP_ID_KEY, {
  state: () => {
    return {
      lightTheme: false,
      serviceUrl: defaultServiceUrl,
      accessToken: defaultAccessToken,
      curMapId: '',
      curProjectId: '',
      curVersion: '',
      curWorkspace: '', // 当前工作区名称，如果为空则是默认的工作区
      curWorkspaceAlias: '', // / 当前工作区别名
      scales: null, // 地图缩放比例 默认单位m
      mapInfos: {},
      myMapIds: [], // 我上传的图形
      myViewPorts: {}, // 我保存的视口信息
      myAnnotataions: {}, // 我保存的批注信息
      annoIdDivOverlay: {}, // 批注id与divOverlay对应表
      dataDisplayIdName: {}, // 数据展示保存时id和名称对应表
      snapQueryLimit: 10000, // 捕捉查询时最多返回的数目
      showNavigationControl: true, // 显示导航条控件
      showMousePositionControl: true, // 显示鼠标位置控件
      showMapExportControl: true, // 显示地图导出控件
      showMiniMapControl: true, // 显示小地图控件(鹰眼控件)
      showMapContextMenu: true, // 右键时显示地图上下文菜单
      pageCount: 30, // 一页显示的地图总数
      accessKey: '', // 访问地图的key，也可以是superKey，如果多个时用;分开。设置了accessKey后，访问有密码保护的图如果key正确，将不会弹密码输入框
      tempConfig: {}, // 做为临时配置
      projectDwgList: [] // 项目dwg列表
    }
  },
  actions: {
    setTheme(light: boolean) {
      this.lightTheme = light
    },
    setCurMapIdVer(mapid: string, version?: string) {
      this.curMapId = mapid
      this.curVersion = version ?? ''
    },
    getVerInfo(prefix?: string) {
      let v = ''
      if (this.curVersion !== 'v1') {
        v = this.curVersion ?? ''
      }
      if (v) {
        return prefix + v
      } else {
        return ''
      }
    },
    getScale() {
      // const key = this.curMapId + '_' + this.curVersion
      // const scales = this.scales as any
      // console.log('scales', scales, key)
      // if (scales[key] === undefined) {
      //   scales[key] = 1
      // }
      // return scales[key]
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      if (item && item.detail && item.detail.scale) {
        return item.detail.scale
      }
      return 1
    },
    async setScale(scale: number) {
      // const key = this.curMapId + '_' + this.curVersion
      // const scales = this.scales as any
      // scales[key] = scale
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      if (item) {
        if (!item.detail) {
          item.detail = { scale }
        } else {
          item.detail.scale = scale
        }
        await editDwg({
          projectId: this.curProjectId,
          mapId: this.curMapId,
          detail: item.detail
        })
      }
    },
    //判断是否标定
    isScaleSet() {
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      if (item && item.detail) {
        if (item.detail.hasOwnProperty('scale')) {
          return true
        }
      }
      return false
    },
    saveViewPort(viewInfo: ViewPortInfo) {
      const key = `${viewInfo.mapId}_${viewInfo.version}`
      const viewPorts = this.myViewPorts as any
      viewPorts[key] = viewPorts[key] || []
      viewInfo.id = viewInfo.id || vjmap.RandomID()
      viewPorts[key].push(viewInfo)
    },
    removeViewPort(mapId: string, version: string, id: string) {
      const key = `${mapId}_${version}`
      const viewPorts = this.myViewPorts as any
      viewPorts[key] = viewPorts[key] || []
      viewPorts[key].splice(
        viewPorts[key].findIndex((item: ViewPortInfo) => item.id === id),
        1
      )
    },
    getAnnotataion() {
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      const annotataions = item.detail.annotataions ? item.detail.annotataions : []
      return annotataions
    },
    async saveAnnotataion(annoInfo: AnnotataionInfo) {
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      const annotataions = item.detail.annotataions ? item.detail.annotataions : []
      annoInfo.id = annoInfo.id || vjmap.RandomID()
      const findIdx = annotataions.findIndex(
        (item: AnnotataionInfo) => item.id === annoInfo.id
      )
      if (findIdx >= 0) {
        // 修改
        annotataions[findIdx] = annoInfo
      } else {
        annotataions.push(annoInfo)
      }
      item.detail.annotataions = annotataions
      await editDwg({
        projectId: this.curProjectId,
        mapId: this.curMapId,
        detail: item.detail
      })
    },
    async removeAnnotataion(mapId: string, version: string, id: string) {
      const item = this.projectDwgList.find((item) => item.value === this.curMapId)
      const annotataions = item.detail.annotataions ? item.detail.annotataions : []

      annotataions.splice(
        annotataions.findIndex((item: AnnotataionInfo) => item.id === id),
        1
      )
      item.detail.annotataions = annotataions
      await editDwg({
        projectId: this.curProjectId,
        mapId: this.curMapId,
        detail: item.detail
      })
    },
    addMyMapId(mapid: string) {
      const id = mapid as never
      if (!this.myMapIds.includes(id)) {
        this.myMapIds.push(id)
      }
    },
    addDataDisplayIdName(mapid: string | undefined, id: string, name: string) {
      if (!mapid) return
      const obj = this.dataDisplayIdName as any
      obj[mapid] = obj[mapid] || []
      obj[mapid].push({
        id,
        name
      })
    },
    getDataDisplayIdName(mapid: string) {
      const obj = this.dataDisplayIdName as any
      return obj[mapid] || []
    },
    getWorkSpaceShowName() {
      if (this.curWorkspaceAlias) {
        return `${this.curWorkspaceAlias}(${this.curWorkspace})`
      } else {
        return this.curWorkspace
      }
    },
    async getMapInfos() {
      try {
        const svc = new vjmap.Service(this.serviceUrl, this.accessToken)
        // 切换至指定工作区
        svc.switchWorkspace(this.curWorkspace)
        this.mapInfos = await svc.listMaps('', '*')
      } catch (error) {
        console.error(error)
      }
    }
  }
  /* 示例主要是把数据存localstorge, 实际工程项目中请保存至后台数据库中 */
  // persist: {
  //   enabled: true,
  //   /* 注意， 因为 localStorage 和 sessionStorage有5M左右的大小限制，如果保存过多会导致失败，此示例只是为了演示用法，实际项目请将数据保存至后台*/
  //   strategies: [
  //     {
  //       storage: myLocalStorage,
  //       paths: [
  //         'lightTheme',
  //         'curWorkspace',
  //         'myMapIds',
  //         'accessKey',
  //         'snapQueryLimit',
  //         'pageCount',
  //         'showNavigationControl',
  //         'showMousePositionControl',
  //         'showMapExportControl',
  //         'showMiniMapControl',
  //         'showMapContextMenu',
  //         'dataDisplayIdName',
  //         'myViewPorts',
  //         'myAnnotataions',
  //         'scales',
  //         'projectDwgList'
  //       ]
  //     }
  //   ]
  // }
})
