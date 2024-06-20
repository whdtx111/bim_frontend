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
            class="page-dialog-meta"
        >
            <template #header>
                <div class="page-dialog-meta-title flex flex-row flex-nowrap justify-between items-center">
                    <p class="h5 font-semibold">模板元数据定义</p>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="page-dialog-meta-table">
                <div class="page-meta-table-title">
                    <span>混凝土工程质量管理数据交换模板用例</span>
                    <el-button type="primary" class="page-meta-table-btn" @click="handleEditHide">保存</el-button>
                </div>
                <el-table
                    :data="tableData"
                    style="min-height: 200px;"
                    >
                    <el-table-column label="序号" prop="id" width="80"/>
                    <el-table-column label="模板元数据说明书" prop="instruction" width="120">
                        <template #default="scope">
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['instruction'] }}</span>
                            </div>
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['instruction']" size="small" ref="input"/>
                            </div>     
                        </template>
                    </el-table-column>
                    <el-table-column label="元数据名称" prop="name" width="100">
                        <template #default="scope">
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['name'] }}</span>
                            </div>
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['name']" size="small"/>
                            </div>                            
                        </template>
                    </el-table-column>
                    <el-table-column label="值" prop="value" width="200">
                        <template #default="scope">  
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['value'] }}</span>
                            </div>                 
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['value']" size="small"/>
                            </div>              
                        </template>
                    </el-table-column>
                    <el-table-column label="值范围" prop="range">
                        <template #default="scope">   
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['range'] }}</span>
                            </div>
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['range']" size="small"/>
                            </div>                              
                        </template>          
                    </el-table-column>
                    <el-table-column label="数据类型" prop="type" width="100">
                        <template #default="scope"> 
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['type'] }}</span>
                            </div> 
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['type']" size="small"/>
                            </div>                               
                        </template>
                    </el-table-column>
                    <el-table-column label="计量单位" prop="unit" width="100">
                        <template #default="scope">
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['unit'] }}</span>
                            </div>
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['unit']" size="small"/>
                            </div>                              
                        </template>
                    </el-table-column>
                    <el-table-column label="信息来源" prop="source">
                        <template #default="scope">  
                            <div v-if="editRow !== scope.row.id">
                                <span>{{ scope.row['source'] }}</span>
                            </div>
                            <div v-else="isEdit && editRow === scope.row.id">
                                <el-input v-model="scope.row['source']" size="small"/>
                            </div>                              
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="100">
                        <template #default="scope"> 
                            <div class="page-dialog-meta-action">
                                <span @click="handleEdit(scope.row.id)">编辑</span>
                                <span @click="handleDelete(scope.row.id)">删除</span>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="page-dialog-meta-add">
                    <span>
                        <span>+</span>
                        <span style="margin-left: 20px;">添加</span>
                    </span>
                </div>
                <div class="page-dialog-meta-pagination">
                    <el-pagination
                        v-model:current-page="currentPage"
                        :small="small"
                        :total="total"
                        layout="slot, prev, pager, next"
                    >
                        <div key="1">共{{ total }}项数据</div>
                    </el-pagination>
                    <div>
                        <span class="align-middle">跳至</span>&nbsp;
                        <el-input v-model="currentPage" :min="1" style="width: 70px;"/>&nbsp;
                        <span class="align-middle">页</span>
                    </div>
                </div>
            </div>
        </el-dialog>
    </client-only>
</template>
<script lang="ts" setup>
    // dialog的样式无法通过组件下的style标签进行修改，这里采用外部链入的方式讲样式导入到组件中
    import "~/assets/css/dialog/meta.scss";
    const props = withDefaults(
        defineProps<{
            metaVisible: boolean
        }>(),
        { metaVisible: false }
    )  
    const emit = defineEmits<{
        (e: 'update:metaVisible', val: boolean): void
    }>()
    
    const loading = ref<boolean>(false);
    const isEdit = ref<boolean>(false);

    const editRow = ref<number>(-1);

    const currentPage = ref<number>(1);
    const total = ref<number>(0);
    const pageSize = ref<number>(10);

    const input = ref();

    let data = [
        {  id: 1, instruction: '模板元数据', name: '模板名称', value: '混凝土质量管理交换数据模板', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 2, instruction: '模板元数据', name: '模板类型', value: '数据交换模板', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 3, instruction: '模板元数据', name: '模板版本', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 4, instruction: '模板元数据', name: '批准单位', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 5, instruction: '模板元数据', name: '发布时间', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 6, instruction: '模板元数据', name: '类别描述', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 7, instruction: '模板元数据', name: '类型系统', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 8, instruction: '模板元数据', name: '类型', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 9, instruction: '模板元数据', name: '是否能使用', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 10, instruction: '模板元数据', name: '模板提供者', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 11, instruction: '模板元数据', name: '模板提供者联系方式', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 12, instruction: '模板元数据', name: '模板管理者', value: '', range: '/', type: '字符串', unit: '/', source: '' },
        {  id: 13, instruction: '模板元数据', name: '模板管理者联系方式', value: '', range: '/', type: '字符串', unit: '/', source: '' },
    ]

    const tableData = ref<typeof data>([]);

    const getVisible = computed(() => props.metaVisible)

    const init = (d: typeof data = []) => {
        const res = d.map((item, index) => {
            return { ...item, id: index + 1 };
        })
        data = res;
        total.value = res.length;
        tableData.value = res.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value );
    }

    const handleEdit = (id: number) => {
        isEdit.value = true;
        editRow.value = id;
        nextTick(() => {
            input.value.focus();
        })
    }

    const handleDelete = (id: number) => {
        // tableData.value.splice(index - 1, 1);
        data = data.filter(item => item.id !== id);
        init(data);
    } 

    const handleEditHide = () => {
        isEdit.value = false;
        editRow.value = -1;
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:metaVisible', false);
        loading.value = false;
    }

    const getList = async () => {

    }

    watch(currentPage, (newVal) => {
        // if(newVal < 1) {
        //     currentPage.value = 1;
        //     return;
        // }
        // if(newVal > Math.floor(total.value / 10) + 1){
        //     currentPage.value = Math.floor(total.value / 10) + 1;
        //     return;
        // } 
        tableData.value = data.slice((newVal - 1) * pageSize.value, newVal * pageSize.value);
    })

    onMounted(() => {
        init(data);
    })

    defineExpose({
        closeDialog
    })
    
</script>