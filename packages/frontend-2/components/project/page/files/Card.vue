<!-- eslint-disable vuejs-accessibility/mouse-events-have-key-events -->
<template>
  <div
    :class="containerClasses"
    @mouseleave=";(showActionsMenu = false), (hovered = false)"
    @mouseenter="hovered = true"
    @click="$emit('click', $event)"
  >
      <div :class="`${height} flex flex-col items-center justify-center`">
        <span class="absolute top-2 left-3 cursor-pointer hover:text-primary">
          <i class="iconfont icon-link" style="font-size: 20px;"></i>
        </span>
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
            :title="files.name"
          >
            <span>{{ files.name }}</span>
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
          <el-tooltip
           placement="bottom"
           trigger="click"
           effect="light"
           >
            <template #content>
              <div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1">
                  <i class="iconfont icon-guanlian align-middle"></i>
                  <span class="pl-2">关联模型</span>
                </div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1">
                  <i class="iconfont icon-zhongmingming align-middle"></i>
                  <span class="pl-2">重命名</span>
                </div>
                <el-divider></el-divider>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1">
                  <i class="iconfont icon-xiazai align-middle"></i>
                  <span class="pl-2">下载</span>
                </div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1" @click="handleDrawDelete">
                  <i class="iconfont icon-shanchu align-middle"></i>
                  <span class="pl-2">删除</span>
                </div>
              </div>
            </template>
            <div class="rotate-90 cursor-pointer">
              <i class="iconfont icon-more text-sky-500 text-xs" style="font-size: 14px;"></i>
            </div>
          </el-tooltip>
        </div>
      </div>
  </div>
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
    file: any
    models: any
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

const showActionsMenu = ref(false)
const hovered = ref(false)
const files = computed(() => props.file);

console.log('files:', files);

const handleDrawDelete = () => {
  fetchService
    .urlPost('/sp/modelMain/deleteStreamFiles.do', { id: files.value.id })
    .then((res) => {
      console.log('res:', res);
    })
}

const containerClasses = computed(() => {
  const classParts = [
    'group rounded-md bg-foundation shadow transition border-2 border-transparent'
  ]

  classParts.push('hover:scale-[1.02] hover:border-outline-2 hover:shadow-xl relative')

  return classParts.join(' ')
})

const updatedAt = computed(() => {
  const modifyTime = files.value.modifyTime;
  return dayjs(modifyTime).from(dayjs())
})
const models = computed(() => props.models);
const icon = computed(() => { 
  const suffix = files.value.name.match(/(?<=\.)(.*?)$/g)[0];
  switch (suffix) {
    case 'xlsx': return '#icon-file-xls';
    case 'xls' : return '#icon-file-xls';
    case 'doc' : return '#icon-file-doc';
    case 'docx' : return '#icon-file-doc';
    case 'ppt': return '#icon-file-ppt';
    default: return '#wenjianjia1'
  }
 })

</script>

<style lang="scss" scoped>
  :deep(){
    .el-divider--horizontal{
      margin: 5px 0;
    }
    .is-light{
      box-shadow: 0px 10px 30px -12px;
    }
  }
</style>
