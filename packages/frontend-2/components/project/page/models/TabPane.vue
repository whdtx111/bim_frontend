<template>
    <div class="page-tabpane">
        <div class="page-tabpane-title flex flex-row items-center pl-4">
            <div style="width: 160px;">文件名</div>
            <div>类型</div>
        </div>
        <div class="page-tabpane-list mt-2 select-none">
            <div class="page-tabpane-item flex flex-row items-center py-4 px-4 mb-2">
                <div style="width: 160px;">钢筋水泥表</div>
                <div style="width: 200px;">Excel</div>
                <div class="text-primary cursor-pointer" style="width: 200px;" @click="handleRoute">
                    <i class="iconfont icon-chakan"></i>
                    <span>查看数据模板编辑器</span>
                </div>
                <el-button type="primary">
                    <i class="iconfont icon-xiazai"></i>
                </el-button>
            </div>
            <div class="page-tabpane-item flex flex-row items-center py-4 px-4 mb-2">
                <div style="width: 160px;">混凝土表</div>
                <div style="width: 200px;">Excel</div>
                <div class="text-primary cursor-pointer" style="width: 200px;">
                    <i class="iconfont icon-chakan"></i>
                    <span>查看数据模板编辑器</span>
                </div>
                <el-button type="primary">
                    <i class="iconfont icon-xiazai"></i>
                </el-button>
            </div>
            <div class="page-tabpane-item flex flex-row items-center py-4 px-4 mb-2">
                <div style="width: 160px;">桩基表</div>
                <div style="width: 200px;">Excel</div>
                <div class="text-primary cursor-pointer" style="width: 200px;">
                    <i class="iconfont icon-chakan"></i>
                    <span>查看数据模板编辑器</span>
                </div>
                <el-button type="primary">
                    <i class="iconfont icon-xiazai"></i>
                </el-button>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
    const props = defineProps<{
        model:any
        project:any
    }>();

    const templateRoute = (
        projectId: string,
        resourceIdString: string
        ) =>
        `/dataTemplate/${projectId}/models/${encodeURIComponent(resourceIdString)}`

    const router = useRouter();

    const project = computed(() => props.project);
    const model = computed(() => props.model);

    const handleRoute = () => {
        const path = templateRoute(project.value.id, model.value.id);
        console.log('path:', path)
        router.push(path);
    }
</script>
<style scoped>
    .page-tabpane{
        width: calc(100% - 20px);
        padding: 10px 10px 0px;
        margin: 0px auto;
        background-color: #eaeef3;
        &-list{
            height: 310px;
            overflow-y: scroll;
        }
        &-item{
            background-color: #fff;
            font-size: 12px;
        }
    }
</style>