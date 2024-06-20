<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-prop"
        >
            <template #header>
                <div class="page-dialog-prop-title flex flex-row flex-nowrap justify-between items-center">
                    <p class="h5 font-semibold">属性字段对应</p>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="page-dialog-prop-container">
                <h3>从以下选择可用字段：</h3>
                <div class="page-dialog-prop-control">
                    <el-select v-model="value" style="width: 240px">
                        <el-option
                            v-for="item in options"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                    <el-button type="primary" style="height: 30px;width: 100px;" @click="changeCol">应用到列表</el-button>
                </div>
                <div>
                    <i 
                      class="iconfont icon-tianjiawenjianjia cursor-pointer hover:text-primary"
                      style="margin-left: 5px;"
                      title="新增属性"
                      @click="handleAddParam"></i>
                    <i
                      :class="['iconfont', 'icon-zhongmingming', checkedCount === 1 ? 'cursor-pointer' : 'cursor-not-allowed', checkedCount === 1 ? 'hover:text-primary' : '']" 
                      style="margin-left: 1em;"
                      title="修改属性"
                      @click="handleUpdateParam"
                     ></i>
                    <i 
                      :class="['iconfont', 'icon-FolderRemove', checkedCount >= 1 ? 'cursor-pointer' : 'cursor-not-allowed', checkedCount === 1 ? 'hover:text-primary' : '']"
                      style="margin-left: 1em;"
                      title="删除属性"
                      @click="handleDelParam"></i>
                </div>
                <div style="margin-top: 5px;">
                    <el-transfer
                        v-model="transValue"
                        filterable
                        filter-placeholder=" "
                        :data="data"
                        class="page-dialog-prop-transfer"
                        :titles="['所有属性', '预选字段']"
                        @change="handleChange"
                        @left-check-change="handleLeftCheck"
                        @right-check-change="handleRightCheck"
                    >
                        <template #default="scope">
                            <div class="page-dialog-prop-transferItem">
                                {{ scope.option.label }}
                            </div>
                        </template>
                    </el-transfer>
                </div>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import "~/assets/css/dialog/prop.scss";

    interface Option {
        key: number
        label: string
        initial: string
    }

    const props = withDefaults(
        defineProps<{
            propVisible: boolean
        }>(),
        { propVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:propVisible', val: boolean): void
    }>();

    const { $eventBus } = useNuxtApp();
    const tableData = useModelTableData();

    const options = [
        { label: '结构框架', value: '结构框架' }
    ]

    let rightOptions: string[] | number[] = [];

    let leftChecked = ref([]), rightChecked = ref([]);

    const transferItem = [
        'Absoptance',
        'Assembly Code', 
        'Assembly Description', 
        'Assembly Name', 
        'Base Constraint', 
        'Base Offset', 
        'Keynote', 
        'Executionde_unit-Unidad_de_ejecucion',
        'Location_code_Codigo_de_localizacion',
        'Uniclass_level_1-Nivel_1_Uniclass',
        'BoQ_code-Codigo_BoQ',
        'Family and Type'
    ]

    const loading = ref<boolean>(false);

    const value = ref('结构框架');
    const transValue = ref<Option[]>([]);
    const data = ref<Option[]>([]);

    const showParamDialog = useState('showParamDialog');
    const showParamPutDialog = useState('showParamPutDialog');

    const handleTransfer = (scope: any) => {
        console.log('scope:', scope);
    }

    const handleChange = (
        value: number[] | string[],
        direction: 'left' | 'right',
        movedKeys: string[] | number[]
    ) => {
        rightOptions = value || [];
        tableData.value.headerChecked = value || [];
        console.log(value, direction, movedKeys)
    }

    const handleLeftCheck = (...data: any) => {
        leftChecked.value = toRaw(data[0]) || [];
        console.log('leftChecked:', leftChecked);
    }

    const handleRightCheck = (...data: any) => {
        rightChecked.value = toRaw(data[0]) || [];
        console.log('rightChecked:', rightChecked);
    }

    const checkedCount = computed(() => leftChecked.value.length + rightChecked.value.length);

    const handleAddParam = () => {
        showParamDialog.value = true;
    }

    const handleUpdateParam = () => {
        if(checkedCount.value !== 1){
            return;
        }
        showParamPutDialog.value = true;
    }

    const handleDelParam = () => {
        if(checkedCount.value < 1){
            return;
        }        
        const delIndex: number[] = [ ...leftChecked.value, ...rightChecked.value ].sort((a, b) => b - a);
        data.value = data.value.filter((item: any, index: number) => {
            return !delIndex.includes(index);
        })
        leftChecked.value = [];
        rightChecked.value = [];
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:propVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.propVisible)

    // 修改表格需要显示的列
    const changeCol = () => {
        const cols: string[] = [];
        rightOptions.map(item => {
            cols.push(tableData.value.header[item]);
        })
        if(!cols.length){
            return;
        }
        ($eventBus as any).emit('changeColumn', cols);
    }

    onMounted(() => {
        data.value = transferItem.map((item, index) => {
            return { key: index, label: item, initial: item };
        })
        // data.value = tableData.value.header.map((item: { prop: string, label: string }, index: number) => {
        //     return { key: index, label: item.prop, initial: item.label }
        // })
        transValue.value = tableData.value.headerChecked;
    })

    defineExpose({
        closeDialog
    })
</script>