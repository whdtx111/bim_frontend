<template>
    <div class="fixed w-[500px] bg-white right-10 bottom-10 p-5" style="z-index: 10;">
        <div class="flex flex-row justify-between items-center">
            <span>正在上传5项</span>
            <el-icon class="cursor-pointer" @click="closeCard"><Close /></el-icon>
        </div>
    </div>
</template>
<script setup lang="ts">
    const emit = defineEmits<{
        (e: 'update:listVisible', val: boolean): void;
    }>()

    const closeCard = () => {
        emit('update:listVisible', false);
    }
</script>