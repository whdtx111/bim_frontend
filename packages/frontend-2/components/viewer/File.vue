<template>
    <div class="w-full h-full relative">
        <iframe 
         srca="http://10.5.58.85:9001/view/mav?viewParam=common/viewOffice__userId=-1__userName=%E4%B9%8C%E9%B8%A6__url=http://10.5.58.132:30812/stream-files-uploads/upload/20240531/f194c3a3d5ea8fd1d7e2512369446702.docx__fileName=f194c3a3d5ea8fd1d7e2512369446702.docx__title=stream-files-uploads/upload/20240531/f194c3a3d5ea8fd1d7e2512369446702.docx__key=15376__mode=view"
         :src="fileUrl"
         frameborder="0"
         class="w-full h-[93%]"
         style="position: absolute;top: 70px;"
         >
        </iframe>
    </div>
</template>

<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    const route = useRoute();
    const fetchService = new FetchService()
    const {
      public: { NUXT_PUBLIC_API_DOCUMENT }
    } = useRuntimeConfig()
    const filePath = ref('');
    const fileId = computed(() => route.params.fileId);
    const fileUrl = computed(() => {
        const reg = /(?<=https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{1,5})(\/[\s\S]*?)$/g;
        const title = filePath.value.match(reg)?.[0] || '';
        console.log('match:', title);
        const key = ((Math.floor(Math.random() * (100000 - 1))) + '').padEnd(5, '0');
        console.log('key:', key);
        const res = `${NUXT_PUBLIC_API_DOCUMENT}/view/mav?viewParam=common/viewOffice__userId=-1__userName=%E4%B9%8C%E9%B8%A6__url=${filePath.value}__title=${title}__key=${key}__mode=view`;
        console.log('res:', res);
        return res;
    })

    onMounted(() => {
        fetchService
         .get('/sp/modelMain/getFilePath.do', { id: fileId.value })
         .then((res: any) => {
           console.log('res:', res);
           filePath.value = res.data;
         })
    })
</script>