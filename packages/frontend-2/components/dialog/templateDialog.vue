<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-template"
        >
            <template #header>
                <div class="page-dialog-template-title flex flex-row flex-wrap justify-between items-center">
                    <span>新建模板表</span>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <el-steps
                style="max-width: 600px"
                :active="active"
                align-center
                class="page-dialog-template-step"
                finish-status="success"
                >
                <el-step title="模板信息" description="创建你的模板信息" />
                <el-step title="定义元数据" description="创建你的模板元数据" />
                <el-step title="搭建数据模板" description="开始搭建数据模板吧！" />
            </el-steps>
            <el-form
             :model="formValue"
             label-width="auto"
             :rules="rules"
             ref="form"
             class="text-black flex flex-col justify-center mt-3 px-20"
             v-if="active === 0"
             >
                <el-form-item label="模板名称" prop="name" required>
                    <el-input v-model="formValue.name" size="default" placeholder="Enter" style="width: 300px;"/>
                </el-form-item>
                <!-- <el-form-item label="模板位置" prop="location" required>
                    <el-select v-model="formValue.location" placeholder="Select" size="default" style="width: 300px;">
                        <el-option v-for="item in locations" :key="item.label" :label="item.label" :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item label="权限设置" required>
                    <el-radio-group v-model="formValue.setting">
                        <el-radio label="公开" value="public" />
                        <el-radio label="私有" value="privite" />
                    </el-radio-group>
                </el-form-item> -->
                <el-form-item label="添加描述" prop="desc">
                    <el-input v-model="formValue.desc" type="textarea" placeholder="Enter" style="width: 300px;" />
                </el-form-item>
                <el-form-item label="创建模板人" prop="creator" required>
                    <el-input v-model="formValue.creator" size="default" placeholder="Enter" style="width: 300px;"/>
                </el-form-item>
            </el-form>
            <el-table
                :data="tableData"
                style="width: 100%"
                class="mt-3"
                v-if="active === 1"
                :header-row-style="{ 'background-color': '#f5f7fa' }"
            >
                <el-table-column label="序号">
                    <template #default="scope">
                        <span>{{ scope.$index + 1 }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="notion" label="模板元数据说明书" width="150">
                    <template #default="scope">
                        <span>{{ scope.row.notion }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="name" label="元数据名称" width="160">
                    <template #default="scope">
                        <span>{{ scope.row.name }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="value" label="值" width="140">
                    <template #default="scope">
                        <el-input v-model="tableData[scope.$index].value" placeholder="输入信息" />
                    </template>                    
                </el-table-column>
                <el-table-column prop="range" label="值范围" width="120">
                    <template #default="scope">
                        <span>{{ scope.row.range }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="type" label="数据类型">
                    <template #default="scope">
                        <span>{{ scope.row.type }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="unit" label="计量单位">
                    <template #default="scope">
                        <span>{{ scope.row.unit }}</span>
                    </template>
                </el-table-column>
                <el-table-column label="操作">
                    <template #default="scope">
                        <span class="cursor-pointer text-primary" @click="handleEdit(scope)">编辑</span>
                        <span class="pl-2 cursor-pointer text-primary" @click="handleDelete(scope)">删除</span>
                    </template>
                </el-table-column>
            </el-table>
            <div v-if="active === 2" class="flex flex-row flex-nowrap justify-between mt-2">
                <div class="left px-2 py-3 overflow-hidden">
                    <div class="text-right">
                        <el-select
                            v-model="wbs"
                            placeholder="选择WBS结构"
                            size="default"
                            style="width: 180px;font-size: 12px;"
                            filterable
                         >
                            <el-option v-for="item in options" :key="item.label" :label="item.label" :value="item.value"/>
                        </el-select>    
                    </div>
                    <el-scrollbar>
                        <el-tree
                            :data="treeData"
                            ref="tree"
                            node-key="id"
                            empty-text="请选择工程"
                            :default-expanded-keys="[1, 5]"
                            style="padding: 0 10px;max-height: calc(100% - 40px);margin-top: 5px;"
                        >
                            <template #default="scope">
                                <div class="w-[200px] truncate" :title="scope.node.label">{{ scope.node.label }}</div>
                            </template>
                        </el-tree>
                    </el-scrollbar>
                </div>
                <div class="right py-5 relative w-full">
                    <div class="px-3 flex flex-row justify-between">
                        <div class="flex flex-row flex-nowrap items-center">
                            <span class="text-black pr-3" style="font-size: 20px;">属性选择</span>
                            <el-input v-model="search" placeholder="请输入属性名称" size="default" style="width: 180px;" />
                        </div>
                        <div class="flex flex-row items-center">
                            <span class="text-primary cursor-pointer pr-5" @click="handleCreateDialogShow">+ 新增属性</span>
                            <el-button type="primary" size="large" plain style="font-size: 16px;" @click="handleDialog">+ 导入字典属性</el-button>
                        </div>
                    </div>
                    <div class="page-dialog-template-table">
                        <el-table
                         :data="attribute"
                         empty-text="暂无数据，请导入字典属性"
                         >
                            <el-table-column label="序号">
                                <template #default="scope">
                                    <span>{{ scope.$index + 1 }}</span>
                                </template>
                            </el-table-column>
                            <el-table-column prop="name" label="属性名称" />
                            <el-table-column prop="version" label="版本" />
                            <el-table-column prop="units" label="单位" />
                            <el-table-column prop="dataType" label="数据类型" />
                            <el-table-column prop="parameterType" label="参数类型" />
                            <el-table-column prop="parameters" label="参数组" />
                            <el-table-column label="操作">
                                <template #default="scope">
                                    <span class="cursor-pointer text-primary">编辑</span>
                                    <span class="cursor-pointer text-primary pl-2">操作</span>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>
                    <div class="absolute bottom-3 right-3">
                        <el-pagination
                         layout="prev, pager, next"
                         :total="pageTotal"
                         :page-size="8"
                         v-model:current-page="currentPage"
                         />
                    </div>
                </div>
            </div>
            <template #footer>
                <div class="float-right pb-10">
                    <el-button size="default" @click="closeDialog">取消</el-button>
                    <el-button size="default" type="primary" @click="submitForm(form)" v-if="active === 0">下一步</el-button>
                    <el-button size="default" type="primary" @click="handleNext" v-if="active === 1">下一步</el-button>
                    <el-button size="default" type="primary" @click="handleFinish" v-if="active === 2">创建</el-button>
                </div>
            </template>
        </el-dialog>
    </client-only>
    <DialogAdddictDialog 
      ref="addDictDialog"
      v-model:dictVisible="showAddDictDialog"
      @add-item="handleAddItem"
    />
    <DialogCreatePropDialog
      ref="createDictDialog"
      v-model:createPropVisible="showCreateDictDialog"
      @add-item="handlePropAdd"
    />
</template>
<script setup lang="ts">
    import type { FormInstance, FormRules, ElTable } from 'element-plus'
    import "~/assets/css/dialog/template.scss";
    import { data, Tree } from "~/components/exchange/config";
    import { list } from '~~/components/resolve/config.js';


    const props = withDefaults(
        defineProps<{
            templateVisible: boolean
        }>(),
        { templateVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:templateVisible', val: boolean): void
        (e: 'add-item', val: any): void
    }>();

    const wbsContext = useWbsContext().value;

    const { $eventBus } = useNuxtApp();
    console.log('eventBus:', $eventBus);

    const loading = ref<boolean>(false);
    const showAddDictDialog = ref<boolean>(false);
    const showCreateDictDialog = ref<boolean>(false);

    const active = ref<number>(2);

    const formValue = reactive({
        name: '',
        location: '',
        setting: 'privite',
        desc: '',
        creator: ''
    });

    const wbs = ref('');

    const options = [
        { label: '长沙涌水闸WBS结构', value: '1' },
        { label: '波哥大地铁WBS结构', value: '2' },
        { label: '海口国兴大厦WBS结构', value: '3' }
    ]

    const form = ref();
    const tree = ref();
    const addDictDialog = ref();
    const createDictDialog = ref();

    const locations = ref([
        { label: '构建分类编码表', value: '构建分类编码表' },
        { label: '清单编码', value: '清单编码' },
        { label: 'WBS编码', value: 'WBS编码' },
        { label: 'EBS编码', value: 'EBS编码' },
        { label: '图号编码', value: '图号编码' },
        { label: '工程量清单', value: '工程量清单' },
        { label: '工程量复核清单', value: '工程量复核清单' },
        { label: 'BOM-1', value: 'BOM-1' },
        { label: 'BOM-2', value: 'BOM-2' },
        { label: '计算模板-1', value: '计算模板-1' },
        { label: '计算模板-2', value: '计算模板-2' },
        { label: '主材清单', value: '主材清单' }
    ]);

    const tableData = ref<any>([]);
    const treeData = ref<any>([]);
    const attribute = ref<any>([]);
    const pageTotal = ref<number>(0);
    const currentPage = ref<number>(1);
    const pageSize = ref<number>(8);
    const search = ref<string>('');

    let originData = [
        {
            notion: '模板元数据',
            name: '模板名称',
            value: '长沙涌水闸_桩基础',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板类型',
            value: '数据交换模板',
            range: '数据交换模板',
            type: '枚举',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板版本',
            value: '',
            range: 'V1-',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '批准单位',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '发布时间',
            value: '',
            range: '时间范围',
            type: '时间',
            unit: '年月日'
        },
        {
            notion: '模板元数据',
            name: '类别描述',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '类型系统',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '类型',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '是否能使用',
            value: '',
            range: '/',
            type: '枚举',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板提供者',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板提供者联系方式',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板管理者',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: '模板提供者联系方式',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
        {
            notion: '模板元数据',
            name: 'CN-IFC信息',
            value: '',
            range: '/',
            type: '字符串',
            unit: '/'
        },
    ];

    let originAttribute: any = [];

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
        location: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择模板位置'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        creator: [
            { 
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请输入模板创始人'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ]
    })

    const submitForm = (formEl: FormInstance | undefined) => {
        if (!formEl) return
        formEl.validate((valid) => {
            if (valid) {
                ElMessage({
                    type: 'success',
                    message: '部位新增成功！'
                });
                active.value++;
                emit('add-item', toRaw(formValue))
            } else {
                console.log('error submit!')
            return false
            }
        })
    }

    const handleNext = () => {
        active.value++;
    }

    const handleFinish = () => {
        ElMessage({
            type: 'success',
            message: '数据模板创建成功！'
        });
        console.log('formValue:', formValue);
        console.log('attribute:', attribute);
        const cols = attribute.value.map((item: any) => { 
            const name = toRaw(item).name; 
            return { label: name, prop: name, value: name }
        });
        
        console.log('origin cols:', cols);
        const info = { position: formValue.location, content: formValue.desc, template: '', name: formValue.name, creator: formValue.creator };
        ($eventBus as any).emit('changeColumn', [{ label: '名称', prop: '名称', value: '名称' }, { label: '类别', prop: '类别', value: '类别' }, ...cols]);
        ($eventBus as any).emit('changeInfo', info);
        ($eventBus as any).emit('wbs-bind', treeData.value);
        
        wbsContext.wbsId = wbs.value;
        closeDialog();

        setTimeout(() => {
            active.value = 0;
        }, 0.5 * 1000)
    }

    const handleEdit = (scope: any) => {
        console.log('scope:', scope);
    }

    const handleDelete = (scope: any) => {
        console.log('scope:', scope);
        originData = originData.filter((item, index) => scope.$index !== index);
        tableData.value = originData;
    }

    const handleAddItem = (props = []) => {
        originAttribute = props || [];
        attribute.value = originAttribute.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value);
        pageTotal.value = originAttribute.length;
    }

    const handlePropAdd = (val: any) => {
        originAttribute.push(val.data);
        attribute.value = originAttribute.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value);
        pageTotal.value = originAttribute.length;
    }

    const handleDialog = () => {
        console.log('handleDialog...');
        showAddDictDialog.value = true;
    }

    const handleCreateDialogShow = () => {
        showCreateDictDialog.value = true;
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:templateVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.templateVisible)

    watch(() => active.value, (newVal) => {
        if(newVal > 2){
            active.value = 0;
        }
    })

    watch(() => wbs.value, (newVal) => {
        if(newVal === '1'){
            treeData.value = [
                {
                    id: 0,
                    classify: '',
                    label: '长沙涌水闸工程',
                    children: wbsContext.menu
                }
            ]
        }
    })

    watch(currentPage, (newVal) => {
        attribute.value = originAttribute.slice((newVal - 1) * pageSize.value, newVal * pageSize.value);
    })

    watch(search, (newVal) => {
        if(newVal === ''){
            attribute.value = originAttribute;
            pageTotal.value = originAttribute.length;
            return;
        }
        const filter = originAttribute.filter((item: any) => {
            return item.name.includes(newVal);
        })
        attribute.value = filter;
        pageTotal.value = filter.length;
    })

    onMounted(() => {
        console.log('data:', data);
        tableData.value = originData.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value);
        pageTotal.value = originData.length;
        attribute.value = [];
    })

    defineExpose({
        closeDialog
    })
</script>