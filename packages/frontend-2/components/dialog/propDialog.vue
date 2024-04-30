<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            custom-class="page-dialog-prop"
        >
            <template #header>
                <div class="page-dialog-prop-title">
                    属性字段对应
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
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
                      class="iconfont icon-tianjiawenjianjia page-dialog-prop-icon"
                      style="margin-left: 5px;"
                      @click="handleAddParam"></i>
                    <i
                      class="iconfont icon-bianji page-dialog-prop-icon" 
                      style="margin-left: 1em;"
                      @click="handleUpdateParam"
                     ></i>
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
    const paramDialogId = useState('paramDialogId');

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

    const handleAddParam = () => {
        showParamDialog.value = true;
        paramDialogId.value = '';
    }

    const handleUpdateParam = () => {
        showParamDialog.value = true;
        paramDialogId.value = 'aaa';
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
        data.value = tableData.value.header.map((item: { prop: string, label: string }, index: number) => {
            return { key: index, label: item.prop, initial: item.label }
        })
        transValue.value = tableData.value.headerChecked;
    })

    defineExpose({
        closeDialog
    })
</script>