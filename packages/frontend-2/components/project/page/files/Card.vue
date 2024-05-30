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
           v-model:visible="tooltipVisible"
           >
            <template #content>
              <div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1" @click="handleRelation">
                  <i class="iconfont icon-guanlian align-middle"></i>
                  <span class="pl-2">关联模型</span>
                </div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1" @click="handleRename">
                  <i class="iconfont icon-zhongmingming align-middle"></i>
                  <span class="pl-2">重命名</span>
                </div>
                <el-divider></el-divider>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1" @click="handleDownload">
                  <i class="iconfont icon-xiazai align-middle"></i>
                  <span class="pl-2">下载</span>
                </div>
                <div class="hover:bg-slate-100 cursor-pointer px-5 py-1" @click="handleFilesDelete">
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
  <ProjectPageFilesCardRenameDialog 
    v-model:open="isRenameDialogOpen"
    :name="fileName"
    :suffix="suffixName"
    :fileId="files.id"
    @updated=""
  />
  <ProjectPageFilesCardDeleteDialog 
    v-model:open="isDeleteDialogOpen"
    :name="files.name"
    :fileId="files.id"
    @updated=""
  />
  <ProjectPageRelationDialog
    v-model:open="isRelationDialogOpen"
    :id="files.id"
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
    file: any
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
const tooltipVisible = ref(false);
const isRenameDialogOpen = ref(false);
const isDeleteDialogOpen = ref(false);
const isRelationDialogOpen = ref(false);

const files = computed(() => props.file);

const fileName = computed(() => {
  const fileName = files.value.name.match(/(.*)?(?=\.[\s\S]*?)/g)?.[0] || '';
  return fileName;
});
const suffixName = computed(() => {
  const fileSuffix = files.value.name.match(/(?<=[\.]*?)(\.[^.]*?)$/g)?.[0] || '';
  return fileSuffix;
})

const models = inject('models');
console.log('file models:', models);
console.log('files:', files);

const getModels = computed(() => models?.value);

const handleFilesDelete = () => {
  tooltipVisible.value = false;
  isDeleteDialogOpen.value = true;
}

const handleDownload = () => {
  let a = document.createElement('a'); 
  a.style.display = 'none'; // 创建一个隐藏的a标签
  a.download = files.value.name;
  a.href = files.value.fileUrl;
  document.body.appendChild(a);
  a.click(); // 触发a标签的click事件
  document.body.removeChild(a);
}

const handleRename = () => {
  tooltipVisible.value = false;
  isRenameDialogOpen.value = true;
}

const handleRelation = () => {
  tooltipVisible.value = false;
  isRelationDialogOpen.value = true;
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
const icon = computed(() => { 
  const suffix = files.value.name.match(/(?<=\.)(.*?)$/g)[0];
  switch (suffix) {
    case 'xlsx': return '#icon-file-xls';
    case 'xls' : return '#icon-file-xls';
    case 'doc' : return '#icon-file-doc';
    case 'docx' : return '#icon-file-doc';
    case 'ppt': return '#icon-file-ppt';
    case 'pptx': return '#icon-file-ppt';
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
