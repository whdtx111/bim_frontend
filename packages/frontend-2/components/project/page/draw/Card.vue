<!-- eslint-disable vuejs-accessibility/mouse-events-have-key-events -->
<template>
  <div
    class="group rounded-md bg-foundation shadow transition border-2 border-transparent hover:scale-[1.02] hover:border-outline-2 hover:shadow-xl relative"
    @mouseleave=";(showActionsMenu = false), (hovered = false)"
    @mouseenter="hovered = true"
    @click="$emit('click', $event)"
  >
    <NuxtLink :to="fileUrl">
      <div :class="`${height} flex flex-col items-center justify-center`">
        <div v-if="linkModels.length">
          <ElTooltip placement="top" trigger="hover" effect="light">
            <template #content>
              <div>
                <div>
                  关联模型：
                </div>
                <div
                  v-for="item in linkModels"
                  :key="item.id"
                  class="w-[150px] truncate"
                  :title="item.name"
                >
                  <span>{{ item.name }}</span>
                </div>
              </div>
            </template>
            <span class="absolute top-2 left-3 cursor-pointer hover:text-primary">
              <i class="iconfont icon-link" style="font-size: 20px"></i>
            </span>
          </ElTooltip>
        </div>

        <div class="w-[50%] h-[50%]">
          <svg class="icon w-full h-full" aria-hidden="true">
            <use :xlink:href="icon"></use>
          </svg>
        </div>
      </div>
      <div class="h-12 flex items-center px-2 py-1 space-x-1">
        <div class="flex-grow min-w-0">
          <div
            class="font-bold truncate text-foreground flex-shrink min-w-0"
            :title="drawing.name"
          >
            <span>{{ drawing.name }}</span>
          </div>
        </div>
        <div class="flex items-center">
          <div
            :class="`text-xs text-foreground-2 mr-1 truncate transition ${
              hovered ? 'w-auto' : 'w-0'
            }`"
          >
            更新自
            <b>{{ updatedAt }}</b>
          </div>
            <ElTooltip
              :key="'tooltip'"
              placement="bottom"
              trigger="click"
              effect="light"
              ref="toolTip"
            >
              <template #content>
                <div @click="handleTipClose">
                  <div
                    class="hover:bg-slate-100 cursor-pointer px-5 py-1"
                    @click="handleRelation"
                  >
                    <i class="iconfont icon-guanlian align-middle"></i>
                    <span class="pl-2">关联模型</span>
                  </div>
                  <div
                    class="hover:bg-slate-100 cursor-pointer px-5 py-1"
                    @click="handleRename"
                  >
                    <i class="iconfont icon-zhongmingming align-middle"></i>
                    <span class="pl-2">重命名</span>
                  </div>
                  <ElDivider></ElDivider>
                  <div
                    class="hover:bg-slate-100 cursor-pointer px-5 py-1"
                    @click="handleDownload"
                  >
                    <i class="iconfont icon-xiazai align-middle"></i>
                    <span class="pl-2">下载</span>
                  </div>
                  <div
                    class="hover:bg-slate-100 cursor-pointer px-5 py-1"
                    @click="handleDrawDelete"
                  >
                    <i class="iconfont icon-shanchu align-middle"></i>
                    <span class="pl-2">删除</span>
                  </div>
                </div>
              </template>
              <div
                class="rotate-90 cursor-pointer"
                @click.stop.prevent=""
              >
                <i
                  class="iconfont icon-more text-sky-500 text-xs"
                  style="font-size: 14px"
                ></i>
              </div>
            </ElTooltip>
        </div>
      </div>
    </NuxtLink>
  </div>
  <ProjectPageDrawCardRenameDialog
    v-model:open="isRenameDialogOpen"
    :name="drawName"
    :suffix="suffixName"
    :draw-id="drawing.id"
    :map-id="drawing.mapId"
    @updated=""
  />
  <ProjectPageDrawCardDeleteDialog
    v-model:open="isDeleteDialogOpen"
    :name="drawing.name"
    :draw-id="drawing.id"
    :map-id="drawing.mapId"
    @updated=""
  />
  <ProjectPageRelationDialog
    :id="drawing.id"
    v-model:open="isRelationDialogOpen"
    :is-dwg="drawing.mapId != null"
    :models="getModels"
  />
</template>
<script lang="ts" setup>
import { FetchService } from '~~/lib/server/fetch/service'

import dayjs from 'dayjs'
// 导入本地化插件
import 'dayjs/locale/zh-cn'
// 设置 dayjs 的语言环境为简体中文
dayjs.locale('zh-cn')

defineEmits<{
  (e: 'click', val: MouseEvent): void
}>()

const props = withDefaults(
  defineProps<{
    draw: any
    showVersions?: boolean
    showActions?: boolean
    disableDefaultLink?: boolean
    height?: string
  }>(),
  {
    showVersions: true,
    showActions: true,
    height: 'h-64'
  }
)

const fetchService = new FetchService()
const route = useRoute()

const showActionsMenu = ref(false)
const isRenameDialogOpen = ref(false)
const isDeleteDialogOpen = ref(false)
const isRelationDialogOpen = ref(false)
const hovered = ref(false)
const tooltipVisible = ref(false)
const nameVisible = ref(false)
const toolTip = ref();

const models = inject('models')

const getModels = computed(() => models?.value)

const drawing = computed(() => props.draw)
console.log('card drawing:', drawing)

const linkModels = computed(() => {
  const { objectId } = drawing.value
  console.log('objectId', objectId)
  const res = models.value.items.filter((item: any) => {
    return objectId.includes(item.id)
  })
  return res
})

const drawName = computed(() => {
  const fileName = drawing.value.name.match(/(.*)?(?=\.[\s\S]*?)/g)?.[0] || ''
  return fileName
})

const suffixName = computed(() => {
  const fileSuffix = drawing.value.name.match(/(?<=[\.]*?)(\.[^.]*?)$/g)?.[0] || ''
  return fileSuffix
})

const handleTipClose = () => {
  toolTip.value?.hide()
}

const handleDrawDelete = () => {
  tooltipVisible.value = false;
  isDeleteDialogOpen.value = true;
}

const handleDownload = () => {
  tooltipVisible.value = false;
  const a = document.createElement('a')
  a.style.display = 'none' // 创建一个隐藏的a标签
  a.download = drawing.value.name
  a.href = drawing.value.fileUrl
  document.body.appendChild(a)
  a.click() // 触发a标签的click事件
  document.body.removeChild(a)
}

const handleRelation = () => {
  tooltipVisible.value = false;
  isRelationDialogOpen.value = true;
}

const handleRename = () => {
  tooltipVisible.value = false;
  isRenameDialogOpen.value = true;
}

const fileUrl = computed(() => {
  const projectId = route.params.id
  const link = linkModels.value.length ? linkModels.value[0]?.id : 'null'
  const fileId = drawing.value.id
  let url = `/dacp/${projectId}/models/${link}/files/${fileId}`
  if (drawing.value.mapId) {
    const mapId = drawing.value.mapId
    url = `/dacp/${projectId}/models/${link}/dwg/${mapId}`
  }
  return url
})

const updatedAt = computed(() => {
  const modifyTime = drawing.value.modifyTime
  return dayjs(modifyTime).from(dayjs())
})
// const models = computed(() => props.models);
const icon = computed(() => {
  try {
    const suffix = drawing.value.name.match(/(?<=\.)(.*?)$/g)[0]
    const iconHref: { [prop: string]: string } = {
      pdf: '#icon-file-pdf',
      dwg: '#icon-file-dwg'
    }
    return iconHref[suffix]
  } catch (error) {}
  return '#icon-file-dwg'
})
</script>

<style lang="scss" scoped>
:deep() {
  .el-divider--horizontal {
    margin: 5px 0;
  }
  .is-light {
    box-shadow: 0px 10px 30px -12px;
  }
}
</style>
