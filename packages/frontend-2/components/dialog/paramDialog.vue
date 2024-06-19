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
            class="page-dialog-param"
        >
            <template #header>
                <div class="flex flex-row justify-between items-center">
                    <p class="h5 font-semibold">参数属性</p>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <el-form :model="form" label-width="auto" class="mt-3 pl-5">
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性名称">
                            <el-input v-model="form.name" style="width: 240px;" size="default" placeholder="输入一个名称"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="属性描述">
                            <el-input v-model="form.desc" style="width: 240px;" size="default" placeholder="添加一个描述"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="专业分类">
                            <el-select v-model="form.category" placeholder="选择专业分类" size="default" style="width: 240px;">
                                <el-option label="Zone one" value="shanghai" />
                                <el-option label="Zone two" value="beijing" />
                            </el-select>                        
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="单位">
                             <el-select v-model="form.unit" placeholder="选择一个单位" size="default" style="width: 240px;">
                                <el-option label="Zone one" value="shanghai" />
                                <el-option label="Zone two" value="beijing" />
                            </el-select>  
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="数据类型">
                            <el-select v-model="form.category" placeholder="选择数据类型" size="default" style="width: 240px;">
                                <el-option label="Zone one" value="shanghai" />
                                <el-option label="Zone two" value="beijing" />
                            </el-select>                        
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数组">
                             <el-select v-model="form.unit" placeholder="选择参数组" size="default" style="width: 240px;">
                                <el-option label="Zone one" value="shanghai" />
                                <el-option label="Zone two" value="beijing" />
                            </el-select>  
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="参数类型">
                            <el-select v-model="form.category" placeholder="选择参数类型" size="default" style="width: 240px;">
                                <el-option label="Zone one" value="shanghai" />
                                <el-option label="Zone two" value="beijing" />
                            </el-select>                        
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="层级">
                            <el-radio-group v-model="form.level">
                                <el-radio value="Sponsor" label="类型参数" />
                                <el-radio value="Venue" label="实例" />
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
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
            paramVisible: boolean
        }>(),
        { paramVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:paramVisible', val: boolean): void
    }>();

    interface Option{
        label: string;
        value: string;
    }



    const loading = ref<boolean>(false);
    const options = ref<Option[]>([]);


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

    const getVisible = computed(() => props.paramVisible)

    const getList = async () => {

    }

    onMounted(() => {
        
    })

    defineExpose({
        closeDialog
    })
</script>