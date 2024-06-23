<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @open="openDialog"
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-addProp"
        >
            <template #header>
                <div class="flex flex-row justify-between items-center">
                    <span class="h5 font-semibold">修改属性</span>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="w-full py-1 px-3 bg-slate-100">
                <el-icon style="font-size: 16px;color: #98A2B3;" class="align-middle"><InfoFilled /></el-icon>
                <span class="text-slate-400 pl-2">修改的属性为该层级下所有构件共有的属性以及相同的属性值</span>
            </div>
            <el-form
                :model="formValue"
                class="mt-5 w-full px-3"
                label-width="auto" 
                size="default"
                >
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性名称" required>
                            <el-input style="width: 100%;" v-model="formValue.name" placeholder="输入名称"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="版本">
                            <el-input style="width: 100%;" v-model="formValue.version" placeholder="输入版本" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性描述" required>
                            <el-input style="width: 100%;" v-model="formValue.desc" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="属性分类" required>
                            <el-input style="width: 100%;" v-model="formValue.category" placeholder="选择属性分类" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="单位" required>
                            <el-input style="width: 100%;" v-model="formValue.unit" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="数据类型" required>
                            <el-input style="width: 100%;" v-model="formValue.type" placeholder="选择数据类型" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="BIM软件数据" required>
                            <el-input style="width: 100%;" v-model="formValue.bim" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数类型" required>
                            <el-input style="width: 100%;" v-model="formValue.param" placeholder="选择参数类型" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="参数组" required>
                            <el-input style="width: 100%;" v-model="formValue.group" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-divider />
                <el-row :gutter="24" style="margin-top: 18px;">
                    <el-col :span="12">
                        <el-form-item label="属性值" required>
                            <el-input style="width: 100%;" v-model="formValue.value" placeholder="输入属性值"/>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div>
                    <el-button size="default" plain @click="closeDialog">取消</el-button>
                    <el-button size="default" type="primary" @click="handlePutProp">确定</el-button>
                </div>
            </template>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import type { FormInstance, FormRules } from 'element-plus'
    import "~/assets/css/dialog/addProp.scss";

    const props = withDefaults(
        defineProps<{
            putPropVisible: boolean
            id: string
        }>(),
        { putPropVisible: false, id: '' }
    );

    const emit = defineEmits<{
        (e: 'update:putPropVisible', val: boolean): void
    }>();

    const { $eventBus } = useNuxtApp();

    const formValue = ref({
        name: '',
        version: '',
        desc: '',
        category: '',
        unit: '',
        type: '',
        bim: '',
        param:'',
        group: '',
        value: ''
    });

    const loading = ref<boolean>(false);

    const openDialog = () => {
        console.log('props id:', props.id);
        formValue.value = {
            name: '',
            version: '',
            desc: '',
            category: '',
            unit: '',
            type: '',
            bim: '',
            param:'',
            group: '',
            value: ''
        }
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:putPropVisible', false);
        loading.value = false;
    }

    const propId = computed(() => props.id as string);

    const handlePutProp = () => {        
        ($eventBus as any).emit('table-put', { id: propId.value as string, value: toRaw(formValue.value) });
    }

    const getVisible = computed(() => props.putPropVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>