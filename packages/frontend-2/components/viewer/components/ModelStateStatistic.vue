<template>
  <div class = "statistic-preview">
      <div class="dropdown">
        <div class="dropdown-title" v-if = "resourceItems.length === 1">
            <span>
              <i class = "iconfont icon-tongji"></i>
               <span class="pl-1">{{modelsLayerSummary[0]}}</span>
            </span>
            <span>{{staticTotal}}</span>
        </div>
        <ElDropdown class = "w-full" v-else>
           <div class="dropdown-title">
              <span>
                <i class = "iconfont icon-tongji"></i>
                 <span class="pl-1">{{currentLayer}}</span>
                 <el-icon class="el-icon--right">
                   <arrow-down />
                 </el-icon>
              </span>
              <span>{{staticTotal}}</span>
          </div>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem v-for = "name in ['总计',...modelsLayerSummary]"
                              :key = "name"
                              @click = "handleLayerChange(name)"
                              :class = "{'active-dropdown' : currentLayer === name}"
              >
                <span class="px-2">{{name}}</span>
              </ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
        <ElDivider class = "divider"></ElDivider>
        <div class = "state-list">
          <div v-for = "item in select.status" :key = "item.value" class="state-list-item">
            <span class="flex items-center">
              <span
                class="w-[6px] h-[6px] rounded-full inline-block"
                :style="{
                        'background-color': bgColorMap[item.value || '3']
                      }"
              ></span>
            <span class="px-1">{{item.label}}</span>
            </span>
            <span>{{item.num}}</span>
          </div>
        </div>
      </div>
    </div>
</template>

<script lang="ts" setup>
import { ArrowDown } from '@element-plus/icons-vue'
import { useInjectedViewerLoadedResources, useInjectedViewerRequestedResources } from '~/lib/viewer/composables/setup'
import { FetchService } from '~/lib/server/fetch/service'

const { modelsAndVersionIds,resourceItems } = useInjectedViewerLoadedResources()

const { items } = useInjectedViewerRequestedResources()
const fetchService = new FetchService()

const currentLayer : Ref<string> = ref('总计')
const select: any = ref({
  status: [
    { label: '合格', value: '1' ,num : 0},
    { label: '不合格', value: '2',num : 0 },
    { label: '待检查', value: '3' ,num : 0},
    { label: '整改后合格', value: '4',num : 0 }
  ]
})

const bgColorMap: any = {
  1: '#3DE9C0',
  2: '#F5B13E',
  3: '#B1B1B1',
  4: '#3E9DF5'
}

const modelIdMaps : any = {
  'dd32dab6a6' : 'a层',   //前井a层
  'e6d00b0d7d' : 'a层',   //后井a层
  'e1eb834a26' : 'a层',   //前井a层补充焊缝
  'f6deb5fb40' : 'a层',   //后井a层补充焊缝
  '97f82ce032' : 'b层',   //后井b层
  'f0a3f6d4a5' : 'b层',   //前井b层
  'a717e3350b' : 'b层',   //后井b层补充焊缝
  'aaa796c65f' : 'b层',   //前井井b层补充焊缝
  'c2afdc6cd9' : 'c层',   //前井c层
  'fc6bb563ad' : 'c层',   //后井c层
  /*'153bbf1072' : '轴网',   //前井轴网
  'f61183f865' : '轴网',   //后井轴网*/
}

const modelIdsGroupByLayer : any = computed(() => {
  const layerModelMap : any = {}
  for (const modelId in modelIdMaps) {
    const layer = modelIdMaps[modelId]
    if(layer in layerModelMap){
      layerModelMap[layer].push(modelId)
    }else {
      layerModelMap[layer] = [modelId]
    }
  }
  return layerModelMap
})

const modelsLayerSummary : any = computed(() => {
 return resourceItems.value.reduce((acc : any,cur :any) => {
    const mapName = modelIdMaps[cur.modelId]
    if(mapName && !acc.includes(mapName)) {
      acc.push(mapName)
    }
    return acc
  },[])
})

const staticTotal = computed(()=>{
  return unref(select).status.reduce((acc : number,cur : any) => acc + cur.num,0)
})

watch(()=> resourceItems.value,(data)=> {
  if(data?.length === 1){   //单个
    nextTick(()=> {
      handleLayerChange(unref(modelsLayerSummary)[0])
    })
  }
  else if (data?.length > 1) {    //多个
    nextTick(()=>{
      handleLayerChange(unref(currentLayer))
    })
  }
},{
  immediate : true,
  deep : true
})

const handleGetVersionIdsByLayer = (layer : string) => {
  debugger;
  let currentLayerModelIds : any = []
  if(layer in unref(modelIdsGroupByLayer)) {
    currentLayerModelIds = unref(modelIdsGroupByLayer)[layer]
  }
  else {  //总计
    currentLayerModelIds = resourceItems.value.map((item:any) => item.modelId)
  }

  return resourceItems.value.filter((item:any) => currentLayerModelIds.includes(item.modelId)).map((item:any) => item.versionId)
}

const handleLayerChange = async (layer : string) => {
  currentLayer.value = layer
  const commitId = handleGetVersionIdsByLayer(layer).join(',')
  await handleGetStateStatistic(commitId)
}

const handleGetStateStatistic = async (commitId : string) => {
  const params = {
    commitId,
    streamId: useRoute().params?.id,
  }
  const { code, data } = (await fetchService.get('/bff/psql/xiasan/weldStatus', params)) as any
  if (code === 200) {
    unref(select).status.forEach((item:any) => {
      if(data[item.value]){
        item.num = data[item.value]
      }else {
        item.num = 0
      }
    })
  }
}

const init = () => {

}

onMounted(()=>{
  init()
})
</script>

<style lang = "scss">
  .active-dropdown{
    background-color: var(--el-dropdown-menuItem-hover-fill);
    color : var(--el-dropdown-menuItem-hover-color);
  }
</style>
<style scoped lang="scss">
.statistic-preview{
  background-color: rgba(71, 84, 103, 0.06);
  backdrop-filter: blur(4px);
  width: 132px;
  height: 142px;
  top: 70px;
  border-radius: 4px 0 0 0;
  right: 21.2rem;
  position: absolute;
  .dropdown {
    &-title{
      width: 100%;
      padding : 12px;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      i,.el-icon{
        font-size: 12px;
      }
    }
    .divider {
      margin : 0 !important;
    }
    .state-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding : 0 12px;
      padding-top: 6px;
      font-size: 12px;
      &-item{
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }
  }
}
</style>
