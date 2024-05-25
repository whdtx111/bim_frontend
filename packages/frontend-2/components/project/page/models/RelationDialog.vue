<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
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
                            <span>0</span>
                        </div>
                    </div>
                    <div class="grow p-3 max-h-full overflow-y-scroll">
                        <div v-if="!files.length">
                            <div v-for="file in files" :key="file.id">
                                <el-checkbox
                                    v-model="file.checked"
                                    size="default"
                                    @change="handleCheckFileChange"
                                >
                                    <span style="font-size: 14px;">{{ file.name }}</span>
                                </el-checkbox>
                            </div>
                        </div>
                        <div class="text-center" v-else>
                            <span class="text-center">暂无文件</span>
                        </div>
                    </div>
                </div>
                <div class="mx-8">
                    <el-button type="primary" size="default" class="mb-5">关联</el-button>
                    <br/>
                    <el-button type="danger" size="default">解除</el-button>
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
                            <span>0</span>
                        </div>
                    </div>
                    <div class="grow p-3 max-h-full overflow-y-scroll">
                        <div v-if="!models.length">
                            <div v-for="model in models" :key="model.id" class="flex justify-between items-center">
                                <div>
                                    <el-checkbox
                                        v-model="model.checked"
                                        size="default"
                                        @change="handleCheckModelChange"
                                    >
                                        <span style="font-size: 14px;">{{ model.name }}</span>
                                    </el-checkbox>
                                </div>
                                <div v-if="model?.relation?.length">
                                    <!-- <span class="inline-block rounded-full bg-slate-200 w-5 h-5 text-center hover:bg-blue-500 hover:text-white cursor-pointer">
                                        {{ model.relation?.length }}
                                    </span> -->
                                </div>
                            </div>
                        </div>
                        <div class="text-center" v-else>
                            <span class="text-center">暂无文件</span>
                        </div>
                    </div>
                </div>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import '~~/assets/css/dialog/relation.scss'

    interface Option{
        id: string | number
        name: string
        checked: boolean
        relation?: number[] | string[]
    }

    const emit = defineEmits<{
        (e: 'update:relationVisible', val: boolean): void;
    }>()
    const props = defineProps<{
        relationVisible: boolean
        model: any
    }>();

    console.log('props:', props);

    const files = ref<Option[]>([]);

    const models = ref<Option[]>([]);

    const checkAllFile = ref<boolean>(false);
    const isFileIndeterminate = ref<boolean>(false);
    const checkAllModel = ref<boolean>(false);
    const isModelIndeterminate = ref<boolean>(false);
    

    const handleCheckModelChange = (val: boolean) => {
        const len = models.value.length;
        let checkedCount = 0;
        models.value.map(item => {
            if(item.checked){
                ++checkedCount;
            }
        })
        if(checkedCount === 0){
            checkAllModel.value = false;
            isModelIndeterminate.value = false;
        }
        if(len === checkedCount){
            checkAllModel.value = true;
            isModelIndeterminate.value = false;
        }
        if(len > checkedCount && checkedCount > 0){
            isModelIndeterminate.value = true;
        }
    }

    const handleCheckFileChange = (val: boolean) => {
        const len = files.value.length;
        let checkedCount = 0;
        files.value.map(item => {
            if(item.checked){
                ++checkedCount;
            }
        })
        if(checkedCount === 0){
            checkAllFile.value = false;
            isFileIndeterminate.value = false;
        }
        if(len === checkedCount){
            checkAllFile.value = true;
            isFileIndeterminate.value = false;
        }
        if(len > checkedCount && checkedCount > 0){
            isFileIndeterminate.value = true;
        }
    }

    const loading = ref<boolean>(false);

    const closeDialog = () => {
        emit('update:relationVisible', false);
        loading.value = false;
        checkAllFile.value = false;
        checkAllModel.value = false;
    }

    watch(checkAllFile, (newVal) => {
        isFileIndeterminate.value = false;
        files.value.map(item => {
            item.checked = newVal;
        })
    })

    watch(checkAllModel, (newVal) => {
        isModelIndeterminate.value = false;
        models.value.map(item => {
            item.checked = newVal;
        })
    })

    const getVisible = computed(() => props.relationVisible);

    onMounted(() => {
        files.value = [
            { id: 1, name: '结构.dwg', checked: false },
            { id: 2, name: '长沙涌水闸.dwg', checked: false },
            { id: 3, name: '桩基础工程量.xlsx', checked: false },
            { id: 4, name: '长沙涌水闸平面布置图.pdf', checked: false },
            { id: 5, name: '堤防工程-长沙涌水闸.rvt', checked: false },
            { id: 6, name: '水闸底板属性表.xlsx', checked: false },
            { id: 7, name: '主模型图纸打包.zip', checked: false },
            { id: 8, name: '水闸WBS编码.xlsx', checked: false },
            { id: 9, name: '水闸EBS编码.xlsx', checked: false }
        ];
        models.value = [
            { id: 1, name: '主模型', checked: false, relation: ['文件1', '文件2', '文件3'] },
            { id: 2, name: '子模型1', checked: false ,relation: ['文件1', '文件2', '文件3', '文件4', '文件5'] },
            { id: 3, name: '子模型2', checked: false, relation: ['文件1', '文件2'] },
            { id: 4, name: '子模型3', checked: false, relation: [] },
            { id: 5, name: '子模型4', checked: false, relation: ['文件1', '文件2', '文件3'] },
            { id: 6, name: '子模型5', checked: false, relation: [] },
            { id: 7, name: '子模型6', checked: false, relation: ['文件1', '文件2', '文件3', '文件4', '文件5', '文件6', '文件7', '文件8'] },
            { id: 8, name: '子模型7', checked: false, relation: [] },
            { id: 9, name: '子模型8', checked: false, relation: [] }
        ]
    })
</script>