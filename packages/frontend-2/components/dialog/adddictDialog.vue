<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            :show-close="false"
            @opened="openDialog"
            @close="closeDialog"
            v-loading="loading"
            class="page-dialog-templateDict"
        >
            <template #header>
                <div class="page-dialog-templateDict-title">
                    <span>从属性字典中添加属性</span>
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="page-dialog-templateDict-body">
                <div class="flex flex-row justify-between">
                    <div>
                        <span class="pr-2">选择一个分类</span>
                        <el-select v-model="category" placeholder="Select" size="default">
                            <el-option v-for="item in categories" :label="item.label" :key="item.value" :value="item.value"/>
                        </el-select>
                    </div>
                    <div>
                        <el-input
                            v-model="search"
                            style="width: 350px"
                            size="default"
                            placeholder="搜索名称"
                            :prefix-icon="Search"
                        />
                    </div>
                </div>
                <el-table
                 :data="tableData"
                 style="width: 100%;margin-top: 10px;"
                 ref="multipleTableRef"
                 @selection-change="handleSelectionChange"
                >
                    <el-table-column type="selection" width="55"/>
                    <el-table-column prop="name" label="属性名称" />
                    <el-table-column prop="category" label="分类" />
                    <el-table-column prop="version" label="版本" />
                    <el-table-column prop="unit" label="单位" />
                    <el-table-column prop="type" label="数据类型" />
                    <el-table-column prop="params" label="参数类型" />
                    <el-table-column prop="group" label="参数组" />
                    <el-table-column prop="class" label="类别" />
                    <el-table-column prop="ebs" label="EBS编码" />
                </el-table>
            </div>
            <template #footer>
                <div>
                    <el-button size="default" plain @click="closeDialog">取消</el-button>
                    <el-button size="default" type="primary" @click="handleAddItem">添加</el-button>
                </div>
            </template>
        </el-dialog>
    </client-only>
</template>

<script setup lang="ts">
    import type { FormInstance, FormRules, ElTable } from 'element-plus'
    import _ from 'lodash-es';
    import "~/assets/css/dialog/template.scss";
    import { data, Tree } from "~/components/exchange/config";
import { CommonModelSelectorModelFragmentDoc } from '~~/lib/common/generated/gql/graphql';

    const props = withDefaults(
        defineProps<{
            dictVisible: boolean
        }>(),
        { dictVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:dictVisible', val: boolean): void
        (e: 'add-item', val: any): void
    }>();

    const menuWbs = useWbsContext().value;
    console.log('menuWbs:', menuWbs);

    const loading = ref<boolean>(false);
    const dictVisible = ref<boolean>(false);
    const category = ref<string>('');
    const search = ref<string>('');
    const multipleSelection = reactive<any>([])
    const tableData = ref<any>([]);

    const multipleTableRef = ref()

    const categories = [
        { label: '尺寸', value: '尺寸' },
        { label: '声音', value: '声音' },
        { label: '其他', value: '其他' }
    ]

    let originAddAttr = [
        {
            name: '桩深度',
            category: '尺寸',
            version: 'V1.0',
            unit: 'm',
            type: '数值',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: ''
        },
        {
            name: '半径',
            category: '尺寸',
            version: 'V1.0',
            unit: 'm',
            type: '数值',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: 'A0403'
        },
        {
            name: '垂直角度',
            category: '尺寸',
            version: 'V1.0',
            unit: '/',
            type: '数值',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: ''
        },
        {
            name: '面积',
            category: '尺寸',
            version: 'V1.0',
            unit: '/',
            type: '枚举',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: ''
        },
        {
            name: '检测管布置',
            category: '尺寸',
            version: 'V1.0',
            unit: '/',
            type: '文本',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: ''
        },
        {
            name: '体积',
            category: '尺寸',
            version: 'V1.0',
            unit: 'm3',
            type: '数值',
            params: '专业（系统）',
            group: '施工信息',
            class: '',
            ebs: ''
        },
        {
            name: '厚度',
            category: '尺寸',
            version: 'V1.0',
            unit: 'm',
            type: '数值',
            params: '专业（系统）',
            group: '产品-物理特征',
            class: '',
            ebs: ''
        },
        {
            name: '降噪',
            category: '声音',
            version: 'V1.0',
            unit: 'Un',
            type: '数值',
            params: '全局项目参数',
            group: '产品-物理特征',
            class: '',
            ebs: ''
        },
        {
            name: '颜色',
            category: '其他',
            version: 'V1.0',
            unit: 'N/A',
            type: '文本',
            params: '全局项目参数',
            group: '产品-物理特征',
            class: '',
            ebs: ''
        }
    ]

    // 关闭回调
    const closeDialog = () => {
        emit('update:dictVisible', false);
        loading.value = false;
    }

    const toggleSelection = (rows?: any) => {
        if (rows) {
            rows.forEach((row: any) => {
            // TODO: improvement typing when refactor table
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                multipleTableRef.value.toggleRowSelection(row, undefined)
            })
        }
    }

    const handleSelectionChange = (val: any) => {
        multipleSelection.value = val
    }

    const handleAddItem = () => {
        const values = toRaw(multipleSelection.value).map((item: any) => toRaw(item));
        ElMessage({
            type: 'success',
            message: '属性添加成功'
        });
        emit('add-item', values);
        closeDialog();
    }

    watch(search, (newVal) => {
        tableData.value = originAddAttr.filter((item: any) => item.name.includes(newVal));
    })

    const openDialog = () => {
        toggleSelection([ originAddAttr[0], originAddAttr[1], originAddAttr[2], originAddAttr[3], originAddAttr[5] ])
    }

    const getVisible = computed(() => props.dictVisible)

    onMounted(() => {
        tableData.value = originAddAttr;
    })
</script>