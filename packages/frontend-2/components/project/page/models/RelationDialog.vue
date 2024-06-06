<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            @open="openDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-relation"
        >
            <template #header>
                <div class="page-dialog-relation-title">
                    批量关联文件
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <h3 class="py-3">多文件和模型挂接</h3>
            <div class="flex flex-row flex-nowrap items-center">
                <div class="w-[250px] h-[320px] border rounded-md flex flex-col">
                    <div class="w-full bg-slate-100 rounded-t-md border-b px-3 flex justify-between items-center">
                        <div>
                            <el-checkbox
                                v-model="checkAllFile"
                                :indeterminate="isFileIndeterminate"
                                size="default"
                            >
                                <span style="font-size: 14px;">其他文件</span>
                            </el-checkbox>
                        </div>
                        <div class="inline-block vertical-middle">
                            <span>{{ fileCount }}</span>
                        </div>
                    </div>
                    <el-scrollbar>
                        <div class="grow p-3">
                            <div v-if="files.length">
                                <div v-for="file in files" :key="file.id" :title="file.name">
                                    <el-checkbox
                                        v-model="file.checked"
                                        size="default"
                                        @change="handleCheckFileChange"
                                    >
                                        <div class="w-[160px] truncate">
                                            <span style="font-size: 14px;">{{ file.name }}</span>
                                        </div>
                                    </el-checkbox>
                                </div>
                            </div>
                            <div class="text-center" v-else>
                                <span class="text-center">暂无文件</span>
                            </div>
                        </div>
                    </el-scrollbar>
                </div>
                <div class="mx-8">
                    <el-button type="primary" size="default" class="mb-5" @click="handleRelation">关联</el-button>
                </div>
                <div class="w-[250px] h-[320px] border rounded-md flex flex-col">
                    <div class="w-full bg-slate-100 rounded-t-md border-b px-3 flex justify-between items-center">
                        <div>
                            <el-checkbox
                                v-model="checkAllModel"
                                :indeterminate="isModelIndeterminate"
                                size="default"
                            >
                                <span style="font-size: 14px;">模型文件</span>
                            </el-checkbox>
                        </div>
                        <div>
                            <span>{{ modelCount }}</span>
                        </div>
                    </div>
                    <el-scrollbar>
                        <div class="grow p-3">
                            <div v-if="models.length">
                                <div v-for="(model, modelIndex) in models" :key="model.id" class="flex justify-between items-center">
                                    <div>
                                        <el-checkbox
                                            v-model="model.checked"
                                            size="default"
                                            @change="handleCheckModelChange"
                                        >
                                            <div class="w-[160px] truncate">
                                                <span style="font-size: 14px;">{{ model.name }}</span>
                                            </div>
                                        </el-checkbox>
                                    </div>
                                    <div v-if="model?.relation?.length">
                                        <el-tooltip
                                            placement="right"
                                            effect="light"
                                            trigger="click"
                                        >
                                            <template #content>
                                                <div
                                                 v-for="(item, index) in model.relation"
                                                 :key="item.fileId"
                                                 class="bg-slate-200 px-3 py-1 my-1 rounded flex items-center"
                                                >
                                                    <span>{{ item.name }}</span>
                                                    <i
                                                     class="iconfont icon-guanbi pl-1 cursor-pointer hover:text-primary"
                                                     @click="handleRemoveBinding(item, modelIndex, index)"
                                                     ></i>
                                                </div>
                                            </template>
                                            <span class="inline-block rounded-full bg-slate-200 w-5 h-5 text-center hover:bg-blue-500 hover:text-white cursor-pointer">
                                                {{ model.relation?.length }}
                                            </span>
                                        </el-tooltip>
                                    </div>
                                </div>
                            </div>
                            <div class="text-center" v-else>
                                <span class="text-center">暂无文件</span>
                            </div>
                        </div>
                    </el-scrollbar>
                </div>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import '~~/assets/css/dialog/relation.scss'
    import { FetchService } from '~~/lib/server/fetch/service'

    interface Option{
        id: string | number
        name: string
        checked: boolean
        relation?: { fileId: string, name: string }[]
    }

    const emit = defineEmits<{
        (e: 'update:relationVisible', val: boolean): void;
    }>()
    const props = defineProps<{
        relationVisible: boolean
        project: any
        model: any
    }>();

    const { $eventBus } = useNuxtApp();
    const fetchService = new FetchService();
    const route = useRoute();
    
    console.log('relation props:', props);

    const files = ref<Option[]>([]);

    const models = ref<Option[]>([]);

    const checkAllFile = ref<boolean>(false);
    const isFileIndeterminate = ref<boolean>(false);
    const checkAllModel = ref<boolean>(false);
    const loading = ref<boolean>(false);
    const isModelIndeterminate = ref<boolean>(false);

    let modelCheckedCount = ref(0), fileCheckedCount = ref(0);

    const init = () => {
        const modelsId = props.model?.items.map((item: any) => {
            return item.id
        })

        fetchService.get('/sp/modelMain/getAllStreamFiles.do', {
            streamId: projectId.value || ''
        }).then((res: any) => {
            console.log('res:', res);
            if (res.code === 200){
                files.value = [];
                models.value = props.model?.items.map((item: any) => {
                    const data = { ...item };
                    data.checked = false;
                    data.relation = [];
                    res.data.forEach((file: any) => {
                        const obj = { ...file };
                        obj.checked = false;
                        file.objectId?.map((item: any) => {
                            if(modelsId.includes(item)){
                                data.checked = true;
                                data.relation.push({ fileId: file.id, name: file.name });
                                obj.checked = true;
                            }
                        })
                        files.value.push(obj);
                    })
                    return data;
                }) || [];
                handleCheckModelChange(true);
                handleCheckFileChange(true);
            }else{
                ElMessage({
                    type: 'error',
                    message: res.msg || '服务器异常，请联系网站管理员'
                })
            }
        })
    }

    const handleCheckModelChange = (val: boolean) => {
        const len = models.value.length;
        let sum = 0;
        modelCheckedCount.value = 0;
        models.value.map(item => {
            if(item.checked){
                ++sum;
            }
        })
        modelCheckedCount.value = sum;
        if(modelCheckedCount.value === 0){
            checkAllModel.value = false;
            isModelIndeterminate.value = false;
        }
        if(len === modelCheckedCount.value){
            checkAllModel.value = true;
            isModelIndeterminate.value = false;
        }
        if(len > modelCheckedCount.value && modelCheckedCount.value > 0){
            isModelIndeterminate.value = true;
        }
    }

    const handleCheckFileChange = (val: boolean) => {
        const len = files.value.length;
        let sum = 0;
        fileCheckedCount.value = 0;
        files.value.map(item => {
            if(item.checked){
                ++sum;
            }
        })
        fileCheckedCount.value = sum;
        if(fileCheckedCount.value === 0){
            checkAllFile.value = false;
            isFileIndeterminate.value = false;
        }
        if(len === fileCheckedCount.value){
            checkAllFile.value = true;
            isFileIndeterminate.value = false;
        }
        if(len > fileCheckedCount.value && fileCheckedCount.value > 0){
            isFileIndeterminate.value = true;
        }
    }

    const fetchPromise = (obj: { id: string, objectId: string[] }): Promise<Object> => {
        return new Promise((resolve, reject) => {
            fetchService
                .bodyPost('/sp/modelMain/linkObjects.do', { id: obj.id, objectId: obj.objectId })
                .then((res: any) => {
                    if(res.code === 200){
                        resolve(res.data);
                    }else{
                        ElMessage({
                            type: 'error',
                            message: res.msg || "服务错误，请联系网站管理员"
                        });
                    }
                })
                .catch((err: any) => {
                    reject(err);
                })
        })
    }

    const handleRelation = () => {
        console.log('models:', models, 'files:', files);
        const checkedModels = models.value.map((item: any) => {
            if(item.checked === true){
                return item.id
            }
        });
        console.log('checkedModels:', checkedModels);
        const linkRequest: { id: string, objectId: string[] }[] = [];
        files.value.map((item: any) => {
            const objectId = item.objectId;
            const set = new Set([...objectId, ...checkedModels]);
            linkRequest.push({ id: item.id, objectId: [...set] });
            return item;
        });
        Promise.all(linkRequest.map((item: any) => fetchPromise(item)))
                .then((res: any) => {
                    console.log('res:', res);
                    ($eventBus as any).emit('dacp-update');
                });
    }

    const handleRemoveBinding = (item: any, modelIndex: number, index: number) => {
        console.log('item:', item, 'model:', models.value[modelIndex]);
        const model = models.value[modelIndex] || {};
        const fileId = item.fileId;
        const file = files.value.filter((item: any) => {
            return item.id === fileId;
        })?.[0] || {}

        console.log('file:', file);
        const objectId = file?.objectId?.filter((item: any) => {
            return item !== model.id;
        })
        console.log('objectId:', objectId);
        // fetchService
        //     .urlPost('/sp/modelMain/linkObjects.do', { id: fileId, objectId })
        //     .then((res: any) => {
        //         console.log('link res:', res);
        //         if(res.code === 200){
        //             init();
        //             ($eventBus as any).emit('dacp-update');
        //         }else{
        //             ElMessage({
        //                 type: 'error',
        //                 message: res.msg || '服务器异常，请联系网站管理员'
        //             })
        //         }
        //     })
        fetchService
            .bodyPost('/sp/modelMain/linkObjects.do', { id: fileId, objectId })
            .then((res: any) => {
                console.log('link res:', res);
                if(res.code === 200){
                    init();
                    ($eventBus as any).emit('dacp-update');
                }else{
                    ElMessage({
                        type: 'error',
                        message: res.msg || '服务器异常，请联系网站管理员'
                    })
                }
            })
    }

    const closeDialog = () => {
        emit('update:relationVisible', false);
        loading.value = false;
        checkAllFile.value = false;
        checkAllModel.value = false;
    }

    const openDialog = () => {
        
    }

    watch(checkAllFile, (newVal) => {
        if(newVal === true){
            fileCheckedCount.value = files.value.length;
        }else if(newVal === false){
            fileCheckedCount.value = 0;
        }
        isFileIndeterminate.value = false;
        files.value.map(item => {
            item.checked = newVal;
        })
    })

    watch(checkAllModel, (newVal) => {
        if(newVal === true){
            modelCheckedCount.value = models.value.length;
        }else if(newVal === false){
            modelCheckedCount.value = 0;
        }
        isModelIndeterminate.value = false;
        models.value.map(item => {
            item.checked = newVal;
        })
    })

    const getVisible = computed(() => props.relationVisible);
    const projectId = computed(() => route.params.id);

    const modelCount = computed(() => `${modelCheckedCount.value}/${models.value.length}`);
    const fileCount = computed(() => `${fileCheckedCount.value}/${files.value.length}`);

    onMounted(() => {

        init();
        // files.value = [
        //     { id: 1, name: '结构.dwg', checked: false },
        //     { id: 2, name: '长沙涌水闸.dwg', checked: false },
        //     { id: 3, name: '桩基础工程量.xlsx', checked: false },
        //     { id: 4, name: '长沙涌水闸平面布置图.pdf', checked: false },
        //     { id: 5, name: '堤防工程-长沙涌水闸.rvt', checked: false },
        //     { id: 6, name: '水闸底板属性表.xlsx', checked: false },
        //     { id: 7, name: '主模型图纸打包.zip', checked: false },
        //     { id: 8, name: '水闸WBS编码.xlsx', checked: false },
        //     { id: 9, name: '水闸EBS编码.xlsx', checked: false }
        // ];
        // models.value = [
        //     { id: 1, name: '主模型', checked: false, relation: ['文件1', '文件2', '文件3'] },
        //     { id: 2, name: '子模型1', checked: false ,relation: ['文件1', '文件2', '文件3', '文件4', '文件5'] },
        //     { id: 3, name: '子模型2', checked: false, relation: ['文件1', '文件2'] },
        //     { id: 4, name: '子模型3', checked: false, relation: [] },
        //     { id: 5, name: '子模型4', checked: false, relation: ['文件1', '文件2', '文件3'] },
        //     { id: 6, name: '子模型5', checked: false, relation: [] },
        //     { id: 7, name: '子模型6', checked: false, relation: ['文件1', '文件2', '文件3', '文件4', '文件5', '文件6', '文件7', '文件8'] },
        //     { id: 8, name: '子模型7', checked: false, relation: [] },
        //     { id: 9, name: '子模型8', checked: false, relation: [] }
        // ]
    })
</script>