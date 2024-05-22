<template>
    <div class="page-dacp-fileList fixed w-[500px] bg-white right-16 bottom-10 p-5" style="z-index: 100;">
        <div class="flex flex-row justify-between items-center pb-5">
            <div class="flex flex-row items-center" v-if="uploadStatus === 'pending'">
                <div class="page-dacp-progress">
                    <svg style="width: 30px;height: 30px;">
                        <circle cx="15" cy="15" r="10" fill="none" stroke-width="5" stroke="#94bfff"></circle>
                        <circle cx="15" cy="15" r="10" fill="none" stroke-width="5" stroke="#165dff" stroke-dasharray="15 50"></circle>
                    </svg>
                </div>
                <span class="pl-1">正在上传 5 项</span>
            </div>
            <div class="flex flex-row items-center" v-if="uploadStatus === 'failed'">
                <div>
                    <svg class="icon" aria-hidden="true" style="width: 20px;height: 20px;">
                        <use xlink:href="#icon-warming"></use>
                    </svg>
                </div>
                <span class="pl-1">上传成功 2 项</span>
            </div>
            <div class="flex flex-row items-center" v-if="uploadStatus === 'success'">
                <div>
                    <svg class="icon" aria-hidden="true" style="width: 20px;height: 20px;">
                        <use xlink:href="#icon-sucess"></use>
                    </svg>
                </div>
                <span class="pl-1">上传成功 5 项</span>
            </div>
            <el-icon class="cursor-pointer" @click="closeCard"><Close /></el-icon>
        </div>
        <div class="max-h-[300px] overflow-y-scroll">
            <div class="flex flex-row items-center py-3 hover:bg-slate-50" v-for="file in uploadList" :key="file.id" @mouseenter="file.isHover = true" @mouseleave="file.isHover = false">
                <div>
                    <svg class="icon" aria-hidden="true" style="width: 30px;height: 30px;">
                        <use :xlink:href="getIcon(file.type)"></use>
                    </svg>
                </div>
                <span class="px-2 flex-1 text-sm truncate" :title="file.fileName">
                    {{ file.fileName }}
                    <div class="w-[90%] h-[5px] bg-slate-300 my-1 rounded-full relative" v-if="file.status === 'loading'">
                        <div class="h-[5px] bg-blue-500 rounded-full" :style="{ width: `${file.progress}%` }"></div>
                    </div>
                </span>
                <span v-if="file.status === 'succeed'" class="text-success pr-3 text-sm w-[70px]">
                    上传成功
                </span>
                <span v-if="file.status === 'failed'">
                    <span class="text-danger pr-3 text-sm w-[70px]" v-if="file.isHover === false">上传失败</span>
                    <span class="pr-3 w-[70px]" v-else>
                        <i class="iconfont icon-refresh pr-5 cursor-pointer" title="重新上传" @click="handleReupload(file)"></i>
                        <i class="iconfont icon-shanchu cursor-pointer" title="删除" @click="handleDelete(file)"></i>
                    </span>
                </span>
                <span v-if="file.status === 'waiting'" class="text-gray-400 pr-3 text-sm w-[70px]">
                    等待上传
                </span>
                <span v-if="file.status === 'loading'" class="pr-3 text-sm w-[70px] text-right">
                    {{ file.size }}M
                </span>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
    type UploadStatus = "pending" | "failed" | "success";

    const emit = defineEmits<{
        (e: 'update:listVisible', val: boolean): void;
    }>()

    const closeCard = () => {
        emit('update:listVisible', false);
    }

    const uploadStatus = ref('pending');
    const uploadList = ref<any>([]);
    
    const getIcon = (type = '') => {
        let res = '';
        switch(type){
            case 'Excel': res = '#icon-file-xls';break;
            case 'Dwg': res = '#icon-file-dwg';break;
            case 'Pdf': res = '#icon-file-pdf';break;
            case 'Rvt': res = '#icon-file-rvt';break;
            default: res = '#icon-a-wenjianjia1';
        }
        return res;
    }

    const handleReupload = (file: any) => {
        console.log('file reupload:', file)
    }

    const handleDelete = (file: any) => {
        console.log('file refresh:', file);
    }

    const changeStatus = (status: UploadStatus = 'pending', fileList = []) => {
        uploadStatus.value = status;
        uploadList.value = fileList;
        console.log('status:', status, 'fileList:', fileList)
    }

    defineExpose({
        changeStatus
    })
</script>
<style lang="scss" scoped>
    @keyframes rotate{
        from{
            transform: rotate(-90deg);
        }
        to{
            transform: rotate(360deg);
        }
    }
    .page-dacp-fileList{
        .page-dacp-progress{
            transform: rotate(-90deg);
            animation-name: rotate;
            animation-duration: 1s;
            animation-iteration-count: infinite;
        }
    }
</style>