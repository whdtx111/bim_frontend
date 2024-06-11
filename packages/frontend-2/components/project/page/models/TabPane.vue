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
                                <use :xlink:href="icons[scope.row.icon]"></use>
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
                        <span class="text-primary cursor-pointer" @click="handleRoute(scope.row.url)">查看</span>
                        <span class="text-primary cursor-pointer pl-2" @click="handleDownload(scope.row.fileUrl, scope.row.fileName)">下载</span>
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
        resourceIdString: string,
        fileId: string
        ) =>
        `/dacp/${projectId}/models/${encodeURIComponent(resourceIdString)}/files/${fileId}`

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
    const modelId = computed(() => props.model.id);
    const projectId = computed(() => route.params.id);

    const data: FileManager[] = [
        { id: 1, name: '钢筋水泥表', type: 'Excel', size: '2M', updatedAt: '2024/02/23 15:25', url: '', downloadUrl: '/down1' },
        { id: 2, name: '混凝土表', type: 'Excel', size: '1.5M', updatedAt: '2024/04/15 09:15', url: '', downloadUrl: '/down2' },
        { id: 3, name: '水闸二维图纸', type: 'DWG', size: '0.8M', updatedAt: '2024/04/15 09:16', url: '', downloadUrl: '/down3' },
        { id: 4, name: '水泥搅拌桩图纸', type: 'PDF', size: '1.2M', updatedAt: '2024/04/16 18:30', url: '', downloadUrl: '/down4' },
        { id: 5, name: '主模型图纸打包', type: 'Folder', size: '200M', updatedAt: '2024/03/15 16:40', url: '', downloadUrl: '/down5' }
    ]

    const icons: { [propName: string]: string } = {
        'Excel': '#icon-file-xls',
        'DWG': '#icon-file-dwg',
        'PDF': '#icon-file-pdf',
        'DOC': '#icon-file-doc',
        'PPT': '#icon-file-ppt',
        'Folder': '#icon-a-wenjianjia1'
    }

    const getFileIcon = (suffix: string = '') => {
        switch(suffix){
            case 'xls':
            case 'xlsx': return 'Excel';
            case 'doc':
            case 'docx': return 'DOC';
            case 'ppt':
            case 'pptx': return 'PPT';
            case 'dwg': return 'DWG';
            case 'pdf': return 'PDF';
            default: return 'Folder';
        }
    }

    const handleRoute = (path: string = '') => {
        router.push(path);
    }

    const handleDownload = (url: string, fileName: string = '') => {
        const a = document.createElement('a'); 
        a.style.display = 'none'; // 创建一个隐藏的a标签
        a.download = fileName;
        a.href = url;
        document.body.appendChild(a);
        a.click(); // 触发a标签的click事件
        document.body.removeChild(a);
    }

    onMounted(() => {
        tableData.value = data;
        fetchService
            .get('/sp/modelMain/getAllStreamFiles.do', { streamId: projectId.value })
            .then((res: any) => {
                console.log('table res:', res);
                if(res.code === 200){
                    tableData.value = res.data.map((item: any) => {
                        const fileId = item.id;
                        const data = { ...item };
                        const newRoute = templateRoute(projectId.value, modelId.value, fileId);
                        data.url = newRoute;
                        data.name = item.name.replace(/\.[^.]*?$/, '');
                        data.fileName = item.name;
                        data.download = item.fileUrl;
                        data.size = (item.size / 1024 / 1024).toFixed(2) + 'M';
                        data.updatedAt = dayjs(new Date(item.modifyTime).valueOf()).format('YYYY/MM/DD HH:MM');
                        const suffixName = item.name.match(/(?<=\.)([^.]*?)$/g)?.[0] || '';
                        data.icon = getFileIcon(suffixName);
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