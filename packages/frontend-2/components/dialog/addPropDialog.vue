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
                    <span class="h5 font-semibold">新增属性</span>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="w-full py-1 px-3 bg-slate-100">
                <el-icon style="font-size: 16px;color: #98A2B3;" class="align-middle"><InfoFilled /></el-icon>
                <span class="text-slate-400 pl-2">新增的属性为该层级下所有构件共有的属性以及相同的属性值</span>
            </div>
            <el-form
                :model="formValue"
                class="mt-5 w-full px-3"
                label-width="auto" 
                size="default"
                ref="form"
                :rules="rules"
                >
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性名称" prop="name" required>
                            <el-input style="width: 100%;" v-model="formValue.name" placeholder="输入名称"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="版本" prop="version">
                            <el-input style="width: 100%;" v-model="formValue.version" placeholder="输入版本" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性描述" prop="detail" required>
                            <el-input style="width: 100%;" v-model="formValue.detail" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数组" prop="parameters" required>
                            <el-select v-model="formValue.parameters" placeholder="选择一个参数" style="width: 100%;">
                                <el-option v-for="item in paramsGroup" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="单位" prop="units" required>
                            <el-select v-model="formValue.units" placeholder="选择一个单位" style="width: 100%;">
                                <el-option v-for="item in units" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="数据类型" prop="dataType" required>
                            <el-select v-model="formValue.dataType" placeholder="选择一个数据类型" style="width: 100%;">
                                <el-option v-for="item in type" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="BIM软件数据" prop="bimType" required>
                            <el-select v-model="formValue.bimType" placeholder="选择一个参数类型" style="width: 100%;">
                                <el-option v-for="item in bims" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数类型" prop="parameterType" required>
                            <el-select v-model="formValue.parameterType" placeholder="选择一个参数类型" style="width: 100%;">
                                <el-option v-for="item in params" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-divider />
                <el-row :gutter="24" style="margin-top: 18px;">
                    <el-col :span="12">
                        <el-form-item label="属性值" prop="value" required>
                            <el-input style="width: 100%;" v-model="formValue.value" placeholder="输入属性值"/>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div>
                    <el-button size="default" plain @click="closeDialog">取消</el-button>
                    <el-button size="default" type="primary" @click="submitForm(form)">创建</el-button>
                </div>
            </template>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import type { FormInstance, FormRules } from 'element-plus'
    import { useAppStore } from '~~/lib/core/helpers/pinia'
    import { units, type, params, paramsGroup, bims, RuleForm } from "~/lib/common/helpers/dict";
    import "~/assets/css/dialog/addProp.scss";

    const props = withDefaults(
        defineProps<{
            addPropVisible: boolean
        }>(),
        { addPropVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:addPropVisible', val: boolean): void
    }>();

    const { $eventBus } = useNuxtApp();
    const store = useAppStore();
    const wbsContext = useWbsContext().value;

    const form = ref<FormInstance>();

    const loading = ref<boolean>(false);

    const formValue = ref<RuleForm>({
        name: '',
        version: '',
        detail: '',
        units: '',
        dataType: '',
        bimType: '',
        parameterType: '',
        parameters: '',
        value: ''
    });

    const rules = reactive<FormRules<RuleForm>>({
        name: [
            { required: true, message: '请输入属性名称', trigger: 'blur' }
        ],
        detail: [
            { required: true, message: '请输入描述内容', trigger: 'blur' }
        ],
        units: [
            { required: true, message: '请选择单位', trigger: 'blur' }
        ],
        dataType: [
            { required: true, message: '请选择数据类型', trigger: 'blur' }
        ],
        bimType: [
            { required: true, message: '请选择BIM软件数据类型', trigger: 'blur' }
        ],
        parameterType: [
            { required: true, message: '请选择参数类型', trigger: 'blur' }
        ],
        parameters: [
            { required: true, message: '请选择一个参数', trigger: 'blur' }
        ],
        value: [
            { required: true, message: '请输入属性值', trigger: 'blur' }
        ]
    })

    const openDialog = () => {
        formValue.value = {
            name: '',
            version: '',
            detail: '',
            units: '',
            dataType: '',
            bimType: '',
            parameterType: '',
            parameters: '',
            value: ''
        }
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:addPropVisible', false);
        loading.value = false;
    }

    const submitForm = (formEl: FormInstance | undefined) => {
        if (!formEl) return
        formEl.validate((valid: boolean) => {
            if (valid) {
                const tempId = store.templateId || '';
                const data = toRaw(formValue.value);
                ($eventBus as any).emit('table-add', { data, index: wbsContext.wbsIndex });
                closeDialog();
            } else {
                console.log('error submit!')
            }
        })
    }

    const getVisible = computed(() => props.addPropVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>