<template>
  <ElPageHeader
    title="返回"
    content="协同图形由多个图形中的图层组合而成，协同图形创建完成后，当所依赖的图形更新后，协同图形将会自动更新至最新版本！"
    @back="goBack"
  />

  <div class="cooperative-wrapper">
    <div class="leftbar">
      <ElInput v-model="filterText" class="filter" placeholder="Filter keyword" />
      <ElScrollbar class="tree">
        <ElTree
          ref="treeRef"
          :props="props"
          :load="loadNode"
          lazy
          show-checkbox
          :filter-node-method="filterNode"
          @check="nodeCheckChange"
        />
      </ElScrollbar>

      <div class="btn">
        <ElButton
          type="success"
          round
          size="large"
          :loading="isCreateing"
          @click="createCooperMap"
        >
          创建协同图形
        </ElButton>
        <ElCheckbox
          v-model="isSetZoomMin"
          class="check"
          label="切换图形时自动缩放至最小级别"
          size="small"
        />
      </div>

      <ElTable class="table" stripe :data="tableData" height="150">
        <ElTableColumn prop="mapid" label="来源图形ID" width="100" />
        <ElTableColumn prop="layers" label="显示图层列表" />
      </ElTable>
    </div>
    <div id="mapcontainer"></div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import vjmap, { IWmsTileUrl, Map } from 'vjmap'
import 'vjmap/dist/vjmap.min.css'
import { useAppStore } from '#vjmap/store/app'
import { reactive, ref, onMounted, watch, UnwrapRef } from 'vue'
import { createNewMap, addWmsLayer, IAddMapLayer } from '#vjmap/lib/mapCompose'
import type { ElTree } from 'element-plus'
import { showError } from '#vjmap/utils/ui'
interface Tree {
  name: string
  leaf?: boolean
}
const app = useAppStore()
const router = useRouter()
const goBack = () => {
  router.push('/')
}
let map: Map // 地图对象
const treeRef = ref<InstanceType<typeof ElTree>>()
const isCreateing = ref(false)
const isSetZoomMin = ref(true)

const serviceUrl = app.serviceUrl
const accessToken = app.accessToken
const svc = new vjmap.Service(serviceUrl, accessToken)
// 切换至指定工作区
svc.switchWorkspace(app.curWorkspace)
if (app.accessKey) {
  app.accessKey.split(';').map((key: string) => svc.addAccessKey(key))
}
onMounted(async () => {
  map = await createNewMap('mapcontainer', svc)
})

// 选择的图层数据
let selectedMapLayers: IAddMapLayer[] = []

const filterText = ref('')
const props = {
  label: 'name',
  children: 'layers',
  isLeaf: 'leaf'
}

watch(filterText, (val) => {
  treeRef.value!.filter(val)
})

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.name.includes(value) || data.leaf
}

const tableData: UnwrapRef<any> = ref([])

const getMapDatas = async () => {
  let infos = app.mapInfos
  if (!infos || Object.keys(infos).length == 0) {
    // 没有获取过数据，再获取下
    await app.getMapInfos()
    infos = app.mapInfos
  }
  const datas = []
  for (const m in infos) {
    const item: any = {}
    item.mapId = m
    // @ts-ignore
    const versions = infos[m].sort((a: any, b: any) => {
      const av = +a.version.substring(1) // 把版本前端的v去了，然后转为数字
      const bv = +b.version.substring(1)
      return bv - av
    }) // 根据版本号排序，把最新的版本放前面
    const maxVersion = versions[0]
    item.version = maxVersion.version
    item.name = m
    datas.push(item)
  }
  return datas
}

const loadNode = async (node: any, resolve: (data: Tree[]) => void) => {
  if (node.level === 0) {
    const mapDatas = await getMapDatas()
    return resolve(mapDatas)
  }
  if (node.level > 1) return resolve([])
  const data = node.data
  // 获取元数据，得到图层列表
  const meta = await svc.metadata(data.mapId, data.version)
  const layers = meta.layers.map((e: any) => {
    return {
      ...e,
      mapId: data.mapId,
      version: data.version,
      leaf: true
    }
  })
  resolve(layers)
}

const nodeCheckChange = async (data: any, node: any) => {
  // 遍历所有的选择节点，把不同的地图id找出来
  const mapIds = node.checkedNodes.reduce((acc: any, cur: any) => {
    acc.add(cur.mapId)
    return acc
  }, new Set())
  selectedMapLayers = []
  for (const mid of mapIds) {
    const layers = node.checkedNodes
      .filter((n: any) => n.mapId == mid && n.leaf)
      ?.map((e: any) => e.name)
    selectedMapLayers.push({
      mapid: mid,
      version: '', // 不用输入版本号，表示以后都用最新版本的
      layers: layers.length != 0 ? layers : undefined // 有设置图层时，才需要传layers字段，否则不用传，表示用默认图层就可以
    })
  }
  // 设置表格数据
  tableData.value = selectedMapLayers.map((m) => {
    return {
      mapid: m.mapid,
      layers: m.layers?.join(',')
    }
  })
  const boundsValid = await addWmsLayer(map, selectedMapLayers, isSetZoomMin.value)
  if (!boundsValid) {
    showError('要叠加的范围太大，请查看要叠加的图形是否处于同样的坐标范围')
  }
}

const createCooperMap = async () => {
  if (selectedMapLayers.length == 0) {
    showError('请先选择要叠加的图形和图层')
    return
  }
  isCreateing.value = true
  try {
    const res = await svc.composeNewMap(selectedMapLayers)
    isCreateing.value = false
    // 导航至上传界面，把新生成的文件id做为参数传递上去。因为新文件在后台已生成，所以不要上传了，只要传fileid即可
    res.mapfrom = res.mapfrom ? encodeURIComponent(res.mapfrom) : ''
    res.mapdependencies = res.mapdependencies
      ? encodeURIComponent(res.mapdependencies)
      : ''
    res.subfrom = res.subfrom ? encodeURIComponent(res.subfrom) : ''
    res.subdependencies = res.subdependencies
      ? encodeURIComponent(res.subdependencies)
      : ''
    router.push(
      `/upload?fileid=${res.fileid}&mapfrom=${res.mapfrom}&mapdependencies=${res.mapdependencies}&subfrom=${res.subfrom}&subdependencies=${res.subdependencies}`
    )
  } catch (error) {
    showError('创建错误', error)
    isCreateing.value = false
  }
}
</script>

<style scoped lang="scss">
.cooperative-wrapper {
  display: flex;
  flex-direction: row;
  margin: 0px;
  padding: 0px;
  width: 100%;
  height: calc(100% - 24px);
  background-color: rgb(227, 246, 249);
}

:deep .el-upload-dragger {
  border: 1px dashed #d1f8e1 !important;
}

.leftbar {
  width: 500px;
  height: 100%;
  margin: 0px;
  padding: 0px;
}

#mapcontainer {
  width: 100%;
  height: 100%;
  background-color: #022b4f;
  position: relative;
  display: block;
}

.tree {
  margin: 0px;
  padding: 0px;
  height: calc(100% - 226px);
}

.btn {
  padding: 0px;
  height: 50x;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  .check {
    margin-left: 15px;
  }
}

.table {
  margin: 0px;
  padding: 0px;
  height: 150x;
}

.filter {
  margin: 0px;
  padding: 0px;
  height: 32x;
}
</style>
