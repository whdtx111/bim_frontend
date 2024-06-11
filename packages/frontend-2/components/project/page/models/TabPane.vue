<template>
    <div class="page-tabpane">
            <el-table
                :data="tableData"
                height="360"
                style="width: 100%;"
                class="pb-3"
                :header-cell-style="{ backgroundColor: '#f5f7fa' }"
            >
                <el-table-column prop="name" width="180">
                    <template #header>
                        <span class="pl-2">名称</span>
                    </template>
                    <template #default="scope">
                        <div class="flex flex-row flex-nowrap items-center">
                            <svg class="icon px-1" aria-hidden="true" style="font-size: 30px;">
                                <use :xlink:href="icons[scope.row.type]"></use>
                            </svg>
                            <span
                             class="text-black truncate inline-block w-full"
                             :title="scope.row.name"
                             >
                             {{ scope.row.name }}
                            </span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="size" label="大小" />
                <el-table-column prop="updatedAt" label="更新时间" width="150" />
                <el-table-column label="操作">
                    <template #default="scope">
                        <span class="text-primary cursor-pointer">查看</span>
                        <span class="text-primary cursor-pointer pl-2" @click="handleDownload(scope)">下载</span>
                    </template>
                </el-table-column>
            </el-table>
    </div>
</template>
<script setup lang="ts">
    import dayjs from 'dayjs';
    import { FetchService } from '~~/lib/server/fetch/service';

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
        type: "Excel" | "DWG" | "PDF" | "Folder" | ""
        size: string
        updatedAt: string
        url: string
        downloadUrl: string
    }

    const route = useRoute();
    const router = useRouter();
    const fetchService = new FetchService();
    
    const tableData = ref<FileManager[]>();

    const project = computed(() => props.project);
    const model = computed(() => props.model);
    const projectId = computed(() => route.params.id);

    const data: FileManager[] = [
        { id: 1, name: '钢筋水泥表', type: 'Excel', size: '2M', updatedAt: '2024/02/23 15:25', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down1' },
        { id: 2, name: '混凝土表', type: 'Excel', size: '1.5M', updatedAt: '2024/04/15 09:15', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down2' },
        { id: 3, name: '水闸二维图纸', type: 'DWG', size: '0.8M', updatedAt: '2024/04/15 09:16', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down3' },
        { id: 4, name: '水泥搅拌桩图纸', type: 'PDF', size: '1.2M', updatedAt: '2024/04/16 18:30', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down4' },
        { id: 5, name: '主模型图纸打包', type: 'Folder', size: '200M', updatedAt: '2024/03/15 16:40', url: templateRoute(project.value.id, model.value.id), downloadUrl: '/down5' }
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

    onMounted(() => {
        tableData.value = data;
        fetchService
            .get('/sp/modelMain/getAllStreamFiles.do', { streamId: projectId.value })
            .then((res: any) => {
                console.log('table res:', res);
                if(res.code === 200){
                    tableData.value = res.data.map((item: any) => {
                        const data = { ...item };
                        const suffixName = item.name.match(/(?<=\.)([^.]*?)$/g)?.[0] || '';
                        console.log('suffixName:', suffixName);
                        data.name = item.name.replace(/\.[^.]*?$/, '');
                        return data;
                    })
                }
            })
    })

</script>
<style scoped>
    .page-tabpane{
        width: 100%;
        padding-top: 5px;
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