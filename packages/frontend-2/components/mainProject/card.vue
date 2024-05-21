<template>
    <div class="page-mainProject-card">
        <el-skeleton style="width: 150px" :loading="loading" animated>
            <template #template>
                <el-skeleton-item variant="image" style="width: 150px; height: 120px" />
                <div style="padding: 14px">
                    <el-skeleton-item variant="h3" style="width: 50%" />
                </div>
            </template>
            <template #default>
                <el-card 
                 style="width: 150px;"
                 class="flex flex-col"
                >
                    <div 
                        style="width: 150px;height: 130px;background-color: #fafafa;border-bottom: 1px solid #e4e7ed;"
                        class="relative"
                        >
                        <el-button type="success" size="small" class="absolute top-2 left-3" plain>已发布</el-button>
                        <div class="page-mainProject-icon absolute">
                            <svg class="icon" aria-hidden="true">
                                <use :xlink:href="icons[type]"></use>
                            </svg>
                        </div>
                    </div>
                    <div class="flex flex-row justify-between p-2">
                        <span>长沙水闸项目</span>
                        <el-popover placement="bottom-start" trigger="click">
                            <template #reference>
                                <i class="iconfont icon-more cursor-pointer hover:text-primary font-semibold"></i>
                            </template>
                            <div class="text-black">
                                <div class="hover:bg-slate-100 cursor-pointer p-2" @click="handleDownload">
                                    <i class="iconfont icon-download-cloud"></i>
                                    <span class="px-2">下载</span>
                                </div>
                                <div class="hover:bg-slate-100 cursor-pointer p-2" @click="handleCopy">
                                    <i class="iconfont icon-copy"></i>
                                    <span class="px-2">复制引用</span>
                                </div>
                            </div>
                        </el-popover>
                    </div>
                </el-card>
            </template>
        </el-skeleton>
    </div>
</template>
<script setup lang="ts">
    import { icons } from './config';

    const props = withDefaults(
        defineProps<{
            type: string
        }>(),
        { type: '' }
    );

    const loading = ref<boolean>(true);

    const handleDownload = () => {
        
    }   

    const handleCopy = () => {

    }

    onMounted(() => {
        setTimeout(() => {
            loading.value = false;
        }, 0.5 * 1000);
    })
</script>
<style scoped>
    .page-mainProject-card{
        margin-right: 20px;
        :deep(.el-card__body){
            padding: 0;
        }
        .icon{
            font-size: 60px;
        }
        span{
            font-size: 14px;
        }
        .page-mainProject-icon{
            top: 60%;
            left: 50%;
            transform: translate(-50%, -50%);
        }
    }
</style>