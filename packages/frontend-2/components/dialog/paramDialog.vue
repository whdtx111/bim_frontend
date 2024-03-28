<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @open="getList"
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            custom-class="page-dialog-param"
        >
            <template #header>
                <div class="page-dialog-param-title">
                    参数属性
                </div>
            </template>
            <div class="page-dialog-param-container flex justify-between aligns-center">
                <div class="page-dialog-param-left">
                    <div class="page-dialog-param-type relative">
                        <h3>参数类型</h3>
                        <el-radio-group v-model="paramValue" size="large" class="pl-1">
                            <el-radio label="项目参数" value="项目参数"></el-radio>
                        </el-radio-group>
                        <p class="pl-3">
                            <el-icon style="vertical-align: middle;"><QuestionFilled /></el-icon>
                            可以出现在计划中，但不能出现在标记中
                        </p>
                        <el-radio-group v-model="paramValue" size="large" class="pl-1">
                            <el-radio label="共享参数" value="共享参数"></el-radio>
                        </el-radio-group>
                        <p class="pl-3">
                            <el-icon style="vertical-align: middle;"><QuestionFilled /></el-icon>
                            可由多个项目和族共享，到处到ODBC，并显示在明细表和标记中
                        </p>
                        <div class="page-dialog-param-btn mt-2 text-right">
                            <el-button style="width: 100px;" color="#f5f5f5">选择</el-button>
                            <el-button style="width: 100px;">导出</el-button>
                        </div>
                    </div>
                    <div class="page-dialog-param-type mt-2">
                        <h3>参数数据</h3>
                        <div>
                            <el-form :model="form" label-width="auto" style="max-width: 600px" class="mt-2 inline-block" label-position="left">
                                <el-form-item label="名称">
                                    <el-input v-model="form.name" style="width: 240px;height: 30px;"/>
                                </el-form-item>
                                <el-form-item label="专业">
                                    <el-select v-model="form.major" placeholder="请选择" style="width: 240px;" size="default">
                                        <el-option label="aaa" value="aaa" />
                                        <el-option label="bbb" value="bbb" />
                                    </el-select>
                                </el-form-item>
                                <el-form-item label="参数类型">
                                    <el-select v-model="form.params" placeholder="请选择" style="width: 240px;" size="default">
                                        <el-option label="aaa" value="aaa" />
                                        <el-option label="bbb" value="bbb" />
                                    </el-select>
                                </el-form-item>
                                <el-form-item label="下方的参数组">
                                    <el-select v-model="form.group" placeholder="请选择" style="width: 240px;" size="default">
                                        <el-option label="aaa" value="aaa" />
                                        <el-option label="bbb" value="bbb" />
                                    </el-select>
                                </el-form-item>
                            </el-form>
                            <div class="inline-block pl-5">
                                <div>
                                    <el-radio-group v-model="paramType" size="large" class="pl-1">
                                        <el-radio label="Type" value="Type"></el-radio>
                                    </el-radio-group>
                                    <span class="pl-2">类型参数</span>
                                    <br />
                                    <el-radio-group v-model="paramType" size="large" class="pl-1">
                                        <el-radio label="Instance" value="Instance"></el-radio>
                                    </el-radio-group>
                                    <span class="pl-2">实例</span>
                                </div>
                                <div class="page-dialog-param-text mt-5">
                                    <el-radio-group v-model="paramGroup" size="large" class="pl-1">
                                        <el-radio label="值会按组类型对齐" value="值会按组类型对齐" :title="'值会按组类型对齐'"></el-radio>
                                    </el-radio-group>
                                    <br />
                                    <el-radio-group v-model="paramGroup" size="large" class="pl-1">
                                        <el-radio label="值会因组实例而异" value="值会因组实例而异" :title="'值会因组实例而异啊啊啊啊啊啊啊啊啊啊'"></el-radio>
                                    </el-radio-group>
                                </div>
                            </div>
                        </div>
                        <h4>工具提示描述：</h4>
                        <p>“没有工具提示说明。编辑此参数以编写自定义工具提示。”</p>
                    </div>
                </div>
                <div class="page-dialog-param-right ml-3" v-if="paramDialogId">
                    <div class="page-dialog-param-type h-full">
                        <h3>分类</h3>
                        <div class="mt-2">
                            <span class="mr-2">筛选列表</span>
                            <el-select
                                v-model="filterList"
                                placeholder="显示所有"
                                size="small"
                                style="width: 120px;"
                                >
                                <el-option label="aaa" value="bbb"/>
                            </el-select>
                        </div>
                        <div class="cursor-pointer mt-2 flex items-center" @click="handleHideAll">
                            <div class="page-dialog-param-radio inline-flex justify-center items-center">
                                <div :class="{ 'page-dialog-param-radio-checked': hideAll }"></div>
                            </div>
                            <span class="pl-1">隐藏未选中类别</span>
                        </div>
                        <div class="page-dialog-param-checkbox mt-2 overflow-y-scroll px-5 py-3">
                            <el-checkbox-group v-model="checkList">
                                <div v-for="(item, index) in options" :key="index" class="border-l border-dashed h-8 flex items-center" style="border-color:#9d9d9d;">
                                    <div class="inline-block w-3 border-t border-dashed align-middle" style="border-color:#9d9d9d;"></div>
                                        <el-checkbox
                                            :label="item.label"
                                            :value="item.value"
                                            style="border-color:#9d9d9d;color: #000;"
                                        />
                                </div>
                            </el-checkbox-group>
                        </div>
                        <div class="pt-1 flex justify-around items-center">
                            <el-button style="width: 110px;height: 30px;" @click="chooseAllOption">全选</el-button>
                            <el-button style="width: 110px;height: 30px;" @click="notChooseAllOption">全不选</el-button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="mt-3 text-right">
                <el-button style="width: 150px;height: 30px;">取消</el-button>
                <el-button type="primary" style="width: 150px;height: 30px;">确认</el-button>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import "~/assets/css/dialog/param.scss";

    const props = withDefaults(
        defineProps<{
            paramVisible: boolean;
            id: string
        }>(),
        { paramVisible: false, id: '' }
    );

    const emit = defineEmits<{
        (e: 'update:paramVisible', val: boolean): void
    }>();

    interface Option{
        label: string;
        value: string;
    }

    const checkboxOption: Option[] = [
        { label: 'Air System', value: 'Air System' },
        { label: 'Air Terminals', value: 'Air Terminals' },
        { label: 'Analytical Beams', value: 'Analytical Beams' },
        { label: 'Analytical Braces', value: 'Analytical Braces' },
        { label: 'Analytical Columns', value: 'Analytical Columns' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' },
        { label: 'Analytical Floors', value: 'Analytical Floors' }
    ]

    const loading = ref<boolean>(false);
    const paramValue = ref<string>('项目参数');
    const paramType = ref<string>('Type');
    const paramGroup = ref<string>('值会按组类型对齐');
    const filterList = ref<string>('');
    const hideAll = ref<boolean>(false);
    const checkList = ref<string[]>([]);
    const reactive = ref<boolean>(false);
    const options = ref<Option[]>([]);

    watch(checkList, (newVal) => {
        console.log('newVal:', newVal);
    })

    watch(hideAll, (newVal) => {
        console.log('hideAll:', newVal);
        if(newVal === true){
            options.value = checkboxOption.filter(item => checkList.value.includes(item.label));
        }else{
            options.value = checkboxOption;
        }
        reactive.value = !reactive.value;
    })

    const paramDialogId = useState('paramDialogId');

    const form = ref({
        name: '',
        major: '',
        params: '',
        group: ''
    })

    // 关闭回调
    const closeDialog = () => {
        emit('update:paramVisible', false);
        loading.value = false;
    }

    const handleHideAll = () => {
        console.log('hideAll:', hideAll.value);
        hideAll.value = !hideAll.value;
    }

    const chooseAllOption = () => {
        checkList.value = checkboxOption.map(({ label }) => {
            return label;
        });
    }

    const notChooseAllOption = () => {
        checkList.value = [];
    }

    const getVisible = computed(() => props.paramVisible)

    const getList = async () => {

    }

    onMounted(() => {
        options.value = checkboxOption;
    })

    defineExpose({
        closeDialog
    })
</script>