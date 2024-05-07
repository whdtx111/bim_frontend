<template>
    <div class="page-tabpane">
        <el-table :data="tableData" style="width: 100%;max-height: 360px;">
            <el-table-column prop="name" width="140">
                <template #header>
                    <span class="pl-2">名称</span>
                </template>
                <template #default="scope">
                    <div class="flex flex-row flex-nowrap items-center">
                        <svg class="icon" aria-hidden="true" style="font-size: 30px;">
                            <use :xlink:href="icons[scope.row.type]"></use>
                        </svg>
                        <span class="text-black font-semibold">{{ scope.row.name }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="version" label="版本" />
            <el-table-column prop="size" label="大小" />
            <el-table-column prop="updatedAt" label="更新时间" width="150" />
            <el-table-column label="操作">
                <template #default="scope">
                    <span class="text-primary cursor-pointer">查看</span>
                    <span class="text-primary cursor-pointer pl-2" @click="handleDownload(scope)">下载</span>
                </template>
            </el-table-column>
        </el-table>
        <!-- <div class="page-tabpane-title pl-4">
            <div style="width: 150px;">文件名</div>
            <div>类型</div>
        </div>
        <div class="page-tabpane-list mt-2 select-none">
            <div class="page-tabpane-item py-4 px-4 mb-2" v-for="item in lists" :key="item.id">
                <div style="width: 150px;">{{ item.name }}</div>
                <div style="width: 100px;">{{ item.type }}</div>
                <div class="text-primary cursor-pointer" style="width: 150px;" @click="handleRoute(item.url)">
                    <i class="iconfont icon-chakan -algin-2 pr-1"></i>
                    <span>数据模板编辑器</span>
                </div>
                <el-button type="primary" @click="handleDownload(item.downloadUrl)">
                    <i class="iconfont icon-xiazai"></i>
                </el-button>
            </div>
        </div> -->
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

    interface FileManager{
        id: number
        name: string
        version: string
        type: "Excel" | "DWG" | "PDF" | "Folder" | ""
        size: string
        updatedAt: string
        url: string
        downloadUrl: string
    }

    const router = useRouter();

    const project = computed(() => props.project);
    const model = computed(() => props.model);

    const tableData: FileManager[] = [
        { id: 1, name: '钢筋水泥表', version: '2014-v1.0', type: 'Excel', size: '2M', updatedAt: '2024/02/23 15:25', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down1' },
        { id: 2, name: '混凝土表', version: '2014-v1.0', type: 'Excel', size: '1.5M', updatedAt: '2024/04/15 09:15', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down2' },
        { id: 3, name: '水闸二维图纸', version: '2014-v1.0', type: 'DWG', size: '0.8M', updatedAt: '2024/04/15 09:16', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down3' },
        { id: 4, name: '水泥搅拌桩图纸', version: '2014-v1.0', type: 'PDF', size: '1.2M', updatedAt: '2024/04/16 18:30', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down4' },
        { id: 5, name: '主模型图纸打包', version: '2014-v1.0', type: 'Folder', size: '200M', updatedAt: '2024/03/15 16:40', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down5' },
    ]

    const icons: { [propName: string]: string } = {
        'Excel': '#icon-file-xls',
        'DWG': '#icon-file-dwg',
        'PDF': '#icon-file-pdf',
        'Folder': '#icon-a-wenjianjia1'
    }

    const handleRoute = (path: string = '') => {
        router.push(path);
    }

    const handleDownload = (url: string) => {
        console.log('url:', url);
    }

</script>
<style scoped>
    .page-tabpane{
        width: calc(100%);
        padding: 10px 0;
        margin: 0px auto;
        &-title{
            div{
                display: inline-block;
            }
        }
        &-list{
            height: 310px;
            overflow-y: scroll;
        }
        &-item{
            background-color: #fff;
            font-size: 12px;
            div{
                display: inline-block;
            }
            .-algin-2{
                vertical-align: -2px;
            }
        }
    }
</style>