<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-propdict"
        >
            <template #header>
                <div class="page-dialog-propdict-title">
                    创建新属性
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <el-form
             :model="formValue"
             label-width="auto"
             :rules="rules"
             ref="form"
             class="text-black"
             >
                <el-row>
                    <el-col :span="6">
                        <el-form-item label="属性名称" prop="name" required>
                            <el-input v-model="formValue.name" size="default" placeholder="输入名称" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="版本" prop="version">
                            <el-input v-model="formValue.version" size="default" placeholder="输入版本" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="属性描述" prop="desc">
                            <el-input v-model="formValue.desc" size="default" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="属性分类" prop="category" required>
                            <el-select v-model="formValue.category" placeholder="选择分类" size="default" style="width:100%;">
                                <el-option v-for="item in category" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="单位" prop="unit">
                            <el-select v-model="formValue.unit" placeholder="选择单位" size="default" style="width:100%;">
                                <el-option v-for="item in unit" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="数据类型" prop="type" required>
                            <el-select v-model="formValue.type" placeholder="选择数据类型" size="default" style="width: 100%;">
                                <el-option v-for="item in type" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="BIM软件数据" prop="bim" required>
                            <el-select v-model="formValue.bim" placeholder="选择数据类别" size="default" style="width: 100%;">
                                <el-option v-for="item in bim" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>                        
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="参数类型" prop="params" required>
                            <el-select v-model="formValue.params" placeholder="选择参数类型" size="default" style="width: 100%;">
                                <el-option v-for="item in params" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数组" prop="group" required>
                            <el-select v-model="formValue.group" placeholder="选择参数组" size="default" style="width: 100%;">
                                <el-option v-for="item in group" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <div class="float-right py-5">
                <el-button size="default" @click="closeDialog">取消</el-button>
                <el-button size="default" type="primary" @click="submitForm(form)">创建</el-button>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import type { FormInstance, FormRules } from 'element-plus'
    import "~/assets/css/dialog/propdict.scss";

    const props = withDefaults(
        defineProps<{
            propdictVisible: boolean
        }>(),
        { propdictVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:propdictVisible', val: boolean): void
        (e: 'add-item', val: any): void
    }>();

    const menuWbs = useWbsContext().value;
    console.log('menuWbs:', menuWbs);

    const loading = ref<boolean>(false);

    const formValue = reactive({
        name: '',
        version: '',
        desc: '',
        category: '',
        unit: 'N/A',
        type: '',
        bim: '',
        params: '',
        group: ''
    });

    const form = ref();

    const category = [
        {
            label: '配件',
            value: '配件'
        },
        {
            label: '声音',
            value: '声音'
        },
        {
            label: '空气流通',
            value: '空气流通'
        },
        {
            label: '认证',
            value: '认证'
        },
        {
            label: '分类',
            value: '分类'
        },
        {
            label: '沟通',
            value: '沟通'
        },
        {
            label: '概念',
            value: '概念'
        },
        {
            label: '建造',
            value: '建造'
        },
        {
            label: '数据测试',
            value: '数据测试'
        },
        {
            label: '尺寸',
            value: '尺寸'
        },
        {
            label: '电气',
            value: '电气'
        },
        {
            label: '环境',
            value: '环境'
        },
        {
            label: '消防',
            value: '消防'
        },
        {
            label: '绿色建筑',
            value: '绿色建筑'
        },
        {
            label: '液压',
            value: '液压'
        },
        {
            label: '身份数据',
            value: '身份数据'
        },
        {
            label: 'IFC',
            value: 'IFC'
        },
        {
            label: '安装',
            value: '安装'
        },
        {
            label: '灯光',
            value: '灯光'
        },
        {
            label: '维护',
            value: '维护'
        },    
        {
            label: '材料',
            value: '材料'
        },    
        {
            label: '操作',
            value: '操作'
        },    
        {
            label: '其他',
            value: '其他'
        },    
        {
            label: '规划',
            value: '规划'
        },    
        {
            label: '水暖',
            value: '水暖'
        },    
        {
            label: '法规',
            value: '法规'
        },    
        {
            label: '需求',
            value: '需求'
        },    
        {
            label: '结构',
            value: '结构'
        },    
        {
            label: '热气流',
            value: '热气流'
        }
    ]

    const unit = [
        {
            label: 'N/A',
            value: 'N/A'
        },
        {
            label: 'ml',
            value: 'ml'
        },
        {
            label: 'm2',
            value: 'm2'
        },
        {
            label: 'm3',
            value: 'm3'
        }
    ]

    const type = [
        {
            label: '数字',
            value: '数字'
        },
        {
            label: '文本',
            value: '文本'
        },
        {
            label: '布尔值',
            value: '布尔值'
        },
        {
            label: '日期和时间',
            value: '日期和时间'
        },
        {
            label: '字符串',
            value: '字符串'
        },
        {
            label: 'URL',
            value: 'URL'
        },
        {
            label: '整数',
            value: '整数'
        },
        {
            label: '表格',
            value: '表格'
        }
    ]

    const bim = [
        {
            label: 'Revit类型参数',
            value: 'Revit类型参数'
        },
        {
            label: 'Revit属性参数',
            value: 'Revit属性参数'
        },
        {
            label: 'CAD参数',
            value: 'CAD参数'
        }
    ]

    const params = [
        {
            label: '全局项目参数',
            value: '全局项目参数'
        },
        {
            label: '专业（系统）',
            value: '专业（系统）'
        },
        {
            label: '对象',
            value: '对象'
        }
    ]

    const group = [
        {
            label: '项目信息',
            value: '项目信息'
        },
        {
            label: '标识信息-分类编码',
            value: '标识信息-分类编码'
        },
        {
            label: '时间属性',
            value: '时间属性'
        },
        {
            label: '施工信息',
            value: '施工信息'
        },
        {
            label: '功能系统属性',
            value: '功能系统属性'
        },
        {
            label: '资产属性-竣工验收',
            value: '资产属性-竣工验收'
        },
        {
            label: '资产属性-资产运维',
            value: '资产属性-资产运维'
        },
        {
            label: '产品属性-技术规格',
            value: '产品属性-技术规格'
        },
        {
            label: '费用属性',
            value: '费用属性'
        },   
        {
            label: '产品属性-物理特征',
            value: '产品属性-物理特征'
        },
        {
            label: '标识属性-元数据',
            value: '标识属性-元数据'
        },
    ]

    const rules = ref<FormRules<typeof formValue>>({
        name: [
            { 
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请输入属性名称'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        category: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择属性分类'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        type: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择数据类型'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        bim: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择数据类别'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        params: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择参数类型'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        group: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择参数组'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
    })

    const submitForm = (formEl: FormInstance | undefined) => {
        if (!formEl) return
        formEl.validate((valid) => {
            if (valid) {
                ElMessage({
                    type: 'success',
                    message: '创建成功！'
                });
                emit('add-item', toRaw(formValue))
                closeDialog();
            } else {
                console.log('error submit!')
            return false
            }
        })
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:propdictVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.propdictVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>