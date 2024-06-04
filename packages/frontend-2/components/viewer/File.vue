<template>
  <div class="w-full h-full relative">
    <iframe
      v-if="fileUrlComputed"
      :src="fileUrlComputed"
      frameborder="0"
      class="w-full h-[93%]"
      style="position: absolute; top: 70px"
    ></iframe>
  </div>
</template>

<script setup lang="ts">
import { FetchService } from '~~/lib/server/fetch/service'

const props = defineProps<{
    fileId: string
}>()

const fetchService = new FetchService()

const {
  public: { NUXT_PUBLIC_API_DOCUMENT }
} = useRuntimeConfig()
const filePath = ref('')
const fileId = computed(() => props.fileId)

const fileUrlComputed = computed(() => {
  if (!filePath.value) return null // 当 filePath 没有值时，不生成 fileUrl

  const reg = /(?<=https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{1,5})(\/[\s\S]*?)$/g
  const title = filePath.value.match(reg)?.[0] || ''
  const key = (Math.floor(Math.random() * 100000) + '').padEnd(5, '0')
  const res = `${NUXT_PUBLIC_API_DOCUMENT}/view/mav?viewParam=common/viewOffice__userId=-1__userName=%E4%B9%8C%E9%B8%A6__url=${filePath.value}__title=${title}__key=${key}__mode=view`
  console.log(res)
  return res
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
