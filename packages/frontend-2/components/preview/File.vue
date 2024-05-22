<template>
    <div class="w-[90%] h-[90%] bg-slate-100 flex flex-col justify-center items-center">
        <img src="~~/assets/images/empty-model.png" class="w-[60%] h-auto" alt="" />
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