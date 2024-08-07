<template>
  <div class="w-full h-full relative">
    <iframe
      v-if="fileUrlComputed"
      id="onlyOfficeIframe"
      :src="fileUrlComputed"
      frameborder="0"
      class="w-full h-[93%]"
      :style="{
        position: 'absolute',
        top: '60px',
        width: `calc(${rightWidth}vw - ${categoryTreeWidth}px)`,
        right: categoryTreeWidth + 'px'
      }"
    ></iframe>
    <div
      :style="{
        position: 'absolute',
        top: '145px' /* 根据需要调整位置 */,
        left: '1px',
        width: '31px',
        height: '144px',
        // backgroundColor: 'green',
        backgroundColor: '#F1F1F1' /* 设置纯色块的颜色 */,
        zIndex: 2 /* 确保它位于 iframe 之上 */
      }"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { FetchService } from '~~/lib/server/fetch/service'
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

const fileUrlComputed = computed(() => {
  if (!filePath.value) return null // 当 filePath 没有值时，不生成 fileUrl

  const reg = /(?<=https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{1,5})(\/[\s\S]*?)$/g
  const title = filePath.value.match(reg)?.[0] || ''
  const key = (Math.floor(Math.random() * 100000) + '').padEnd(5, '0')

  const res = `${SMARTLINK_API_JAVA}/view/mav?viewParam=common/viewOffice__userId=-1__userName=%E4%B9%8C%E9%B8%A6__url=${filePath.value}__title=${title}__key=${key}__mode=view`
  console.log('iframe url:', res)
  return res
})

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
      filePath.value = res.data
    })
}
</script>
