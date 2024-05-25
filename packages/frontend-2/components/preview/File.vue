<template>
    <div class="w-[100%] h-auto flex flex-col justify-center items-center">
        <img src="~~/assets/images/empty-file.png" class="w-[50%] h-auto" alt="" />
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