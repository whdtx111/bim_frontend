<template>
  <div class="map-card-group">
    <el-row>
      <el-pagination
        v-model:currentPage="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[5, 10, 30, 50, 100, 200, 500, 600, 800, 1000, 2000, 3000]"
        :small="true"
        :background="true"
        layout="sizes, prev, pager, next"
        :total="mapCards.length"
        :hide-on-single-page="false"
        @size-change="handleSizeChange"
        class="rmargin20"
      />
      切换工作区
      <el-select
        v-model="curWorkspace"
        @change="changeWorkspace"
        allow-create
        filterable
        class="m-2 rmargin20"
        placeholder="请选择要切换的工作区"
        size="small"
      >
        <el-option
          v-for="item in workspaces"
          :key="item.index"
          :label="item.label"
          :value="item.name"
        />
      </el-select>
      <el-button type="success" plain size="small" @click="showWorkspaceMgr()">
        工作区管理
      </el-button>
    </el-row>
    <el-row>
      <el-col
        class="card-col"
        :xs="12"
        :sm="9"
        :md="6"
        :lg="4"
        :xl="4"
        v-for="item in curPageMapCards"
        :key="item.key"
      >
        <el-card
          class="card-item"
          :id="item.mapId"
          shadow="hover"
          :body-style="{ padding: '0px', color: '#0000ff' }"
        >
          <router-link :to="item.url()">
            <div v-if="item.curStatus == 'working'" class="card-imge bg-working">
              <el-icon>
                <loading />
              </el-icon>
              <div>正在处理数据中...</div>
            </div>
            <div v-else-if="item.curStatus == 'error'" class="card-imge bg-error">
              <el-icon>
                <icon-picture />
              </el-icon>
              <div>{{ item.curErrMsg || '打开失败!' }}</div>
            </div>
            <div v-else>
              <el-image
                :key="[item.key, JSON.stringify(props.options)].join('_')"
                :src="item.curImgUrl"
                lazy
                :class="item.passwordProtection ? 'card-image-lock' : 'card-image'"
              >
                <template #error>
                  <div class="card-imge">
                    <el-icon>
                      <icon-picture />
                    </el-icon>
                    <div v-if="item.curErrMsg">
                      {{ item.curErrMsg }}
                    </div>
                  </div>
                </template>
              </el-image>
              <SvgIcon
                v-if="item.passwordProtection"
                name="lock"
                :width="64"
                :height="64"
                color="#880015"
                class="map-lock"
              ></SvgIcon>
              <el-tooltip
                v-if="item.mapdependencies"
                :content="item.getMapdependenciesContent()"
                raw-content
                effect="light"
              >
                <el-tag class="co-map-tag" type="success">协同图形</el-tag>
              </el-tooltip>
            </div>
          </router-link>
          <div class="card-bottom">
            <div class="operation">
              <div class="text-ellipsis width150" :title="item.mapId">
                图名称: {{ item.mapId }}
              </div>
              <el-dropdown
                :trigger="currentPage == 1 ? 'hover' : 'click'"
                size="small"
                type="primary"
                @command="(cmd: string) => mapRunCmd(item, cmd)"
              >
                <el-button type="primary" size="small" plain>操作</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="update">更新图形</el-dropdown-item>
                    <el-dropdown-item command="renameMapId">
                      重命名图名称
                    </el-dropdown-item>
                    <el-dropdown-item command="delver">删除此版本</el-dropdown-item>
                    <el-dropdown-item
                      command="delretain3ver"
                      v-if="item.versions.length > 3"
                    >
                      只保留最新的三个版本
                    </el-dropdown-item>
                    <el-dropdown-item command="delmap">删除图形</el-dropdown-item>
                    <el-dropdown-item command="clearCache">
                      清空缓存数据
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="setPassword"
                      v-if="!item.passwordProtection"
                    >
                      设置地图密码
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="modifyPassword"
                      v-if="item.passwordProtection"
                    >
                      修改地图密码
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="getAccessKey"
                      v-if="item.passwordProtection"
                    >
                      获取地图AccessKey
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="resetAccessKey"
                      v-if="item.passwordProtection"
                    >
                      重置地图AccessKey
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="setImageMapBounds"
                      v-if="item.maptype == 'image'"
                    >
                      设置图像地图范围
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div class="text-ellipsis" :title="item.curUploadname">
              文件名: {{ item.curUploadname }}
            </div>
            <div class="operation">
              <el-tooltip content="当前版本号" placement="top">
                <el-tag v-if="item.versions.length == 1">{{ item.curVersion }}</el-tag>
                <el-dropdown
                  v-else
                  :trigger="currentPage == 1 ? 'hover' : 'click'"
                  size="small"
                  type="primary"
                  @command="(ver: string) => item.setVersion(ver)"
                >
                  <el-button type="success" size="small" plain>
                    {{ item.curVersion }}
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item :command="v.version" v-for="v in item.versions">
                        {{ v.version }}
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-tooltip>
              <el-tooltip
                content="地图打开方式(内存模式,几何栅格,几何矢量)"
                placement="bottom"
                v-if="!item.maptype"
              >
                <el-radio-group v-model="item.curMapOpenway" size="small">
                  <el-radio-button label="内存"></el-radio-button>
                  <el-radio-button label="栅格"></el-radio-button>
                  <el-radio-button label="矢量"></el-radio-button>
                </el-radio-group>
              </el-tooltip>
              <el-tag style="margin-left: 125px" type="success" v-else>图像</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture as IconPicture, Loading } from '@element-plus/icons-vue'
import { ref, watch, onMounted, computed } from 'vue'
import { useAppStore } from '#vjmap/store/app'
import vjmap from 'vjmap'
import { getInput, inputPassword, showConfirm, showError } from '#vjmap/utils/ui'
import { dialog } from '#vjmap/lib/dialog'
import permission from '#vjmap/views/Dialog/permission.vue'
import SvgIcon from '#vjmap/components/SvgIcon.vue'
import workspaceMgr from '../Dialog/workspaceMgr.vue'
import imageMapBounds from '#vjmap/views/Dialog/imageMapBounds.vue'
const app = useAppStore()
const router = useRouter()
const mapCards = ref<any>([])
const currentPage = ref(1)
const pageSize = ref(app.pageCount || 30)
const curWorkspace = ref('')
const workspaces = ref<any>([])

const emit = defineEmits(['mapCountChange'])
interface PropOptions {
  mapType?: String
  sortType?: String
  sortOrder?: String
  searchKey?: String
}
const props = defineProps<{
  options: PropOptions
}>()

watch(
  () => props.options,
  (value) => {
    listMap(value)
  },
  { deep: true }
)

watch(
  () => app.mapInfos,
  () => {
    listMap(props.options)
  },
  { deep: false }
)

onMounted(async () => {
  await getWorkspaces()
  listMap(props.options)
})

const handleSizeChange = (val: number) => {
  app.pageCount = val
}

const curPageMapCards = computed(() => {
  let offset = (currentPage.value - 1) * pageSize.value
  return offset + pageSize.value >= mapCards.value.length
    ? mapCards.value.slice(offset, mapCards.value.length)
    : mapCards.value.slice(offset, offset + pageSize.value)
})

const listMap = (opts: PropOptions) => {
  let cards = []
  let infos = app.mapInfos as any
  let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
  // 切换至指定工作区
  svc.switchWorkspace(app.curWorkspace)
  if (app.accessKey) {
    app.accessKey.split(';').map((key: string) => svc.addAccessKey(key))
  }
  for (let m in infos) {
    let item: any = {}
    item.mapId = m
    // 根据条件过滤
    if (opts.mapType == '系统图形') {
      if (item.mapId.indexOf('sys_') != 0) continue
    } else if (opts.mapType == '我的图形') {
      if (!app.myMapIds.includes(item.mapId as never)) continue
    }
    // 搜索
    if (opts.searchKey) {
      if (item.mapId.indexOf(opts.searchKey) < 0) continue
    }
    item.versions = infos[m].sort((a: any, b: any) => {
      let av = +a.version.substring(1) // 把版本前端的v去了，然后转为数字
      let bv = +b.version.substring(1)
      return bv - av
    }) // 根据版本号排序，把最新的版本放前面
    let maxVersion = item.versions[0]

    item.setVersion = function (ver: string) {
      let findVer = this.versions.find((v: any) => v.version == ver)
      this.curVersion = findVer.version // 版本号
      this.curGeom = findVer.geom // 几何渲染打开
      this.curStatus = findVer.status // 状态 working(正在处理),  finish(处理完成), error(处理错误)
      this.curImgUrl = svc.thumbnailUrl(
        this.mapId,
        this.curVersion == '_' ? maxVersion.version : this.curVersion,
        200,
        200
      ) // 图片地址
      this.curUploadname = findVer.uploadname // 上传文件名
      this.curMtime = findVer.mtime // 最近修改时间
      this.curErrMsg = findVer.errmsg // 如有错误，错误内容
      this.key = item.mapId + '_' + item.curVersion
      this.mapdependencies = findVer.mapdependencies //地图依赖
      this.maptype = findVer.maptype ?? '' // 地图类型
      this.passwordProtection = findVer.passwordProtection === true ? true : false // 是否有密码保护

      this.curMapOpenway = this.curGeom ? '栅格' : '内存' //  打开方式
    }
    item.setVersion(maxVersion.version) // 把最新的版本做为当前版本

    // 如果是协同图形，还需要加一个自动更新的最新版本，这样打开的时候，如果依赖的有变化，就会自动更新至最新版本
    if (item.mapdependencies) {
      let updateMaxVer = { ...maxVersion, version: '_' } // 版本号改了就可以，改成_，表示用自动更新至最新版本，其他数据和当前最新版本的数据一样
      item.versions = [updateMaxVer, ...item.versions] //放到最前面
      item.setVersion(updateMaxVer.version) // 把自动更新的最新版本做为当前版本
    }

    // 打开地图的地址
    item.url = function () {
      let mapopenway = vjmap.MapOpenWay.GeomRender
      let isVector = false
      if (this.curMapOpenway == '内存') {
        mapopenway = vjmap.MapOpenWay.Memory
      } else if (this.curMapOpenway == '矢量') {
        isVector = true
      }
      let workspace = ''
      if (app.curWorkspace) {
        workspace = `&workspace=${app.curWorkspace}`
      }
      return `/map/${this.mapId}?version=${this.curVersion}&mapopenway=${mapopenway}&vector=${isVector}${workspace}`
    }

    // 得到地图依赖的内容
    item.getMapdependenciesContent = function () {
      let content = item.mapdependencies.split('||').map((item: string) => {
        return `<a href="#/upload?mapid=${item}" target="_blank" class="a_update_map">${item}</a>     <a href="#/map/${item}" target="_blank" class="a_update_map">在线绘制更新</a>`
      })
      return `<div style="background:#E9FFE9">当所依赖的图形更新时,<br/>打开协同图形会自动更新至最新版本!<br/>所依赖的图形名称为(点击图名称进行上传更新):<br/>或者点击在线更新，在绘图工具里绘制图形，点击最下面的保存更新图形<br/>${content.join(
        '<br/>'
      )}</div>`
    }

    cards.push(item)
  }

  // 排序
  if (opts.sortType == '更新时间') {
    cards.sort((a, b) => {
      if (a.curMtime < b.curMtime) {
        return 1
      }
      if (a.curMtime > b.curMtime) {
        return -1
      }
      return 0
    })
  } else if (opts.sortType == '文件名称') {
    cards.sort((a, b) => {
      if (a.mapId < b.mapId) {
        return -1
      }
      if (a.mapId > b.mapId) {
        return 1
      }
      return 0
    })
  }
  if (opts.sortOrder == '倒序') {
    mapCards.value = cards.reverse()
  } else {
    mapCards.value = cards
  }
  emit('mapCountChange', opts.mapType, cards.length)
}

// 刷新图形
const refreshMap = async () => await app.getMapInfos()

const mapRunCmd = async (item: any, cmd: string) => {
  let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
  // 切换至指定工作区
  svc.switchWorkspace(app.curWorkspace)
  if (app.accessKey) {
    app.accessKey.split(';').map((key: string) => svc.addAccessKey(key))
  }
  try {
    let isNeedRefresh = false
    if (cmd == 'update') {
      // 更新
      router.push(`/upload?mapid=${item.mapId}`)
      return
    }
    if (cmd == 'renameMapId') {
      if (item.passwordProtection) {
        // 如果有密码保护，并且输入密码或supterKey才能操作。不能输入accessKey， accessKey没有此权限
        await inputPassword(svc, '请输入密码或superKey', item.mapId)
      }
      // 重命名图形名称
      let newMapId = await getInput('重命名图形名称', '请输入新的图形名称', item.mapId)
      let res = await svc.cmdRenameMap(item.mapId, newMapId as string)
      if (res.error) {
        showError('重命名图形名称失败！ ' + res.reason)
      } else {
        ElMessage({
          type: 'success',
          message: '操作成功'
        })
        refreshMap()
      }
      return
    } else if (cmd == 'delver') {
      // 删除版本
      if (item.passwordProtection) {
        // 如果有密码保护，并且输入密码或supterKey才能操作。不能输入accessKey， accessKey没有此权限
        await inputPassword(svc, '请输入密码或superKey', item.mapId)
      }
      await showConfirm(`是否真的要删除图 ${item.mapId} 的 ${item.curVersion} 版本?`)
      let res = await svc.cmdDeleteMap(item.mapId, item.curVersion)
      if (res.error) {
        showError(res.reason)
        return
      }
      isNeedRefresh = true
    } else if (cmd == 'delretain3ver') {
      if (item.passwordProtection) {
        // 如果有密码保护，并且输入密码或supterKey才能操作。不能输入accessKey， accessKey没有此权限
        await inputPassword(svc, '请输入密码或superKey', item.mapId)
      }
      // 删除版本
      await showConfirm(
        `是否真的要删除图 ${item.mapId} 的其余版本，只保留最新的三个版本?`
      )
      let res = await svc.cmdDeleteMap(item.mapId, '*', 3)
      if (res.error) {
        showError(res.reason)
        return
      }
      isNeedRefresh = true
    } else if (cmd == 'delmap') {
      if (item.passwordProtection) {
        // 如果有密码保护，并且输入密码或supterKey才能操作。不能输入accessKey， accessKey没有此权限
        await inputPassword(svc, '请输入密码或superKey', item.mapId)
      }
      // 删除地图
      await showConfirm(`是否真的要删除图 ${item.mapId}`)
      let res = await svc.cmdDeleteMap(item.mapId, '*') // * 代表所有版本
      if (res.error) {
        showError(res.reason)
        return
      }
      isNeedRefresh = true
    } else if (cmd == 'clearCache') {
      if (item.passwordProtection) {
        // 如果有密码保护，并且输入密码或supterKey才能操作。不能输入accessKey， accessKey没有此权限
        await inputPassword(svc, '请输入密码或superKey', item.mapId)
      }
      // 删除地图
      await showConfirm(
        `是否真的要删除此版本图的缓存数据 ${item.mapId} 的 ${item.curVersion} `
      )
      await svc.cmdClearMapCache(item.mapId, item.curVersion)
      isNeedRefresh = true
    } else if (cmd == 'setPassword') {
      // 设置密码
      let res = await dialog({
        is: permission,
        props: {
          opType: 0,
          mapId: item.mapId,
          svc
        },
        showBtn: false
      })
      if (res && res.cancel) return
      isNeedRefresh = true
    } else if (cmd == 'modifyPassword') {
      // 修改密码
      let res = await dialog({
        is: permission,
        props: {
          opType: 1,
          mapId: item.mapId,
          svc
        },
        showBtn: false
      })
      if (res && res.cancel) return
      isNeedRefresh = true
    } else if (cmd == 'getAccessKey') {
      // 获取accessKey
      let res = await dialog({
        is: permission,
        props: {
          opType: 2,
          mapId: item.mapId,
          svc
        },
        showBtn: false
      })
      return
    } else if (cmd == 'resetAccessKey') {
      // 重置accessKey
      let res = await dialog({
        is: permission,
        props: {
          opType: 3,
          mapId: item.mapId,
          svc
        },
        showBtn: false
      })
      if (res && res.cancel) return
    } else if (cmd == 'setImageMapBounds') {
      let meta = await svc.metadata(item.mapId, item.version)
      let res = await dialog({
        is: imageMapBounds,
        props: {
          ...meta
        },
        showBtn: false
      })
      if (res && res.cancel) return
      await svc.updateMetadata(res, item.mapId, item.version)
    }
    if (isNeedRefresh) refreshMap()
    ElMessage({
      type: 'success',
      message: '操作成功'
    })
  } catch (error) {
    showError('操作失败!', error)
  }
}

// 获取所有工作区
const getWorkspaces = async () => {
  try {
    let svc = new vjmap.Service(app.serviceUrl, app.accessToken)
    let res = (await svc.getWorkspaces()) || []
    // 把非公开的工作区过滤了。如果不是root权限的token去获取的话，非公开的工作区名称将返回空
    res = res.filter((e: any) => e.name != '')
    let idx = 0
    workspaces.value = res.map((w: any) => {
      return {
        ...w,
        index: ++idx,
        label: w.alias ? `${w.alias}(${w.name})` : w.name,
        name: w.name
      }
    })
    // 把默认工作区加上，放到第一个
    workspaces.value = [
      {
        index: 0,
        label: '默认工作区',
        name: ''
      },
      ...workspaces.value
    ]
    let findIdx = workspaces.value.findIndex((w: any) => w.name == app.curWorkspace)
    if (findIdx >= 0) {
      // 如果找到了之前设置的工作区，则用当前设置的工作区做为默认
      curWorkspace.value = app.curWorkspace
      app.curWorkspaceAlias = workspaces.value[findIdx].alias
    } else {
      app.curWorkspace = '' // 没找到设置的工作区，用默认的工作区
      app.curWorkspaceAlias = ''
    }
  } catch (error) {
    showError('操作失败!', error)
  }
}

// 选择工作区改变事件
const changeWorkspace = async () => {
  app.curWorkspace = curWorkspace.value
  app.curWorkspaceAlias = ''
  let findIdx = workspaces.value.findIndex((w: any) => w.name == app.curWorkspace)
  if (findIdx >= 0) {
    app.curWorkspaceAlias = workspaces.value[findIdx].alias
  }
  await refreshMap()
}

const showWorkspaceMgr = async () => {
  await dialog({
    is: workspaceMgr,
    showBtn: false
  })
}
</script>

<style lang="scss" scoped>
.map-card-group {
  width: 100%;

  .rmargin20 {
    margin-right: 20px;
  }
  .card-image {
    height: 200px;
    width: 200px;
  }

  .card-image-lock {
    height: 200px;
    width: 200px;
    opacity: 0.4;
  }

  .card-col {
    padding: 5px;
  }

  .card-imge {
    height: 200px;
    width: 200px;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    color: var(--el-text-color-secondary);
    font-size: 16px;
  }

  .bg-working {
    background: #dcfae8;
  }

  .bg-error {
    background: #faecec;
  }

  .card-bottom {
    padding: 2px;
    font-size: 14px;

    .operation {
      display: flex;
      height: 40px;
      flex-direction: row;
      align-items: center;
      justify-content: space-around;
    }
  }

  .text-ellipsis {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    width: 200px;
  }

  .width150 {
    width: 150px !important;
  }

  .co-map-tag {
    position: absolute;
    right: 3px;
    top: 3px;
  }

  .map-lock {
    position: absolute;
    left: 68px;
    top: 68px;
  }

  .card-item {
    position: relative;
  }
}
</style>
