<template>
    <div class="w-[90%] h-[90%] bg-slate-100">
        <div class="flex flex-col items-center pt-5">
            <img src="~~/assets/images/empty-model.png" class="w-[60%] h-auto" alt="">
            <span class="text-sm text-slate-400">待上传文件</span>
        </div>
    </div>
</template>
<script setup lang="ts">
    type FileStatus = "noFile" | ""

    const props = defineProps<{
        status: FileStatus
    }>()
</script>
<style scoped lang="scss">

</style>