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
            class="page-dialog-part"
        >
            <template #header>
                <div class="page-dialog-part-title">
                    <span>新增部位</span>
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <el-form
             :model="formValue"
             label-width="auto"
             :rules="rules"
             ref="form"
             size="default"
             class="text-black flex flex-col justify-center items-center"
             >
                <el-form-item label="名称" prop="name">
                    <el-input v-model="formValue.name" placeholder="输入名称" style="width: 300px;"/>
                </el-form-item>
                <el-form-item label="所属层级" prop="level">
                    <el-select v-model="formValue.level" placeholder="选择层级" style="width: 300px;">
                        <el-option v-for="item in levels" :key="item.id" :label="item.wbsName" :value="item.wbsCode" />
                    </el-select>
                </el-form-item>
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
    import "~/assets/css/dialog/part.scss";

    const props = withDefaults(
        defineProps<{
            partVisible: boolean
        }>(),
        { partVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:partVisible', val: boolean): void
        (e: 'add-item', val: any): void
    }>();

    const wbsContext = useWbsContext().value;
    console.log('wbsContext:', wbsContext);

    const loading = ref<boolean>(false);

    const formValue = reactive({
        name: '',
        level: ''
    });

    const levels: any = ref([]);

    const form = ref();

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
        level: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择层级'));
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
                emit('add-item', toRaw(formValue))
                closeDialog();
            } else {
                console.log('error submit!')
            return false
            }
        })
    }

    const openDialog = () => {
        levels.value = toRaw(wbsContext.wbsTree) || [];
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:partVisible', false);
        loading.value = false;
        form.value.resetFields();
    }

    const getVisible = computed(() => props.partVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>