<!--
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-07-30 10:59:52
 * @LastEditors: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @LastEditTime: 2024-08-09 14:31:56
 * @FilePath: /server/Users/huimli/Code/smartlinks-frontend/packages/frontend-2/components/viewer/File.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="w-full h-full relative">
    <MineOnlyOffice
      v-if="filePath"
      id="onlyOfficeIframe"
      frameborder="0"
      class="w-full h-[93%]"
      :url="filePath"
      :style="{
        height: 'calc(100% - 60px)',
        left: '1px',
        position: 'absolute',
        top: '70px',
        width: `calc(${rightWidth}vw - ${categoryTreeWidth + 1}px)`,
        right: categoryTreeWidth + 'px'
      }"
    ></MineOnlyOffice>
    <!-- <div
      :style="{
        position: 'absolute',
        top: '145px' /* 根据需要调整位置 */,
        left: '1px',
        width: '31px',
        height: '144px',
        backgroundColor: '#F1F1F1' /* 设置纯色块的颜色 */,
        zIndex: 2 /* 确保它位于 iframe 之上 */
      }"
    />
    <div
      :style="{
        position: 'absolute',
        top: '60px' /* 根据需要调整位置 */,
        left: '1px',
        width: `calc(${rightWidth}vw - ${categoryTreeWidth + 1}px)`,
        height: '33px',
        backgroundColor: '#F1F1F1' /* 设置纯色块的颜色 */,
        zIndex: 2 /* 确保它位于 iframe 之上 */
      }"
    /> -->
  </div>
</template>

<script setup lang="ts">
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { FetchService, replaceMinioUrls } from '~~/lib/server/fetch/service'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
const {
  ui: { categoryTreeWidth }
} = useInjectedViewerState()
const props = defineProps<{
  fileId: string
  rightWidth: number
}>()
const {
  public: { SMARTLINK_API_JAVA }
} = useRuntimeConfig()

const fetchService = new FetchService()

const filePath = ref('')
const fileId = computed(() => props.fileId)

emit.on(MessageType.REFRESH_ONLY_OFFICE, () => {
  const iframe = document.getElementById('onlyOfficeIframe')
  iframe.contentWindow.location.reload()
})

watch(
  fileId,
  (newFileId, oldFileId) => {
    if (newFileId !== oldFileId) {
      fetchFilePath()
    }
  },
  { immediate: true }
)

function fetchFilePath() {
  fetchService
    .get('/sp/modelMain/getFilePath.do', { id: fileId.value })
    .then((res: any) => {
      replaceMinioUrls(res)
      filePath.value = res.data
    })
}
</script>
