<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            class="page-dialog-menu"
        >
            <template #header>
                <div class="page-dialog-menu-title">
                    新建工程分解结构树
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <el-form
             :model="formValue"
             label-width="auto"
             class="flex flex-col justify-center items-center"
             :rules="rules"
             ref="form"
             >
                <el-form-item label="项目名称" prop="name">
                    <el-input v-model="formValue.name" size="default" disabled style="width: 300px;" />
                </el-form-item>
                <el-form-item label="项目阶段" prop="part">
                    <el-select v-model="formValue.part" placeholder="选择" size="default" style="width: 300px;">
                        <el-option v-for="item in parts" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item label="单位工程" prop="project">
                    <el-input v-model="formValue.project" size="default" style="width: 300px;" />
                </el-form-item>
                <el-form-item label="EBS调用" prop="apply">
                    <el-select v-model="formValue.apply" placeholder="选择" size="default" style="width: 300px;">
                        <el-option v-for="item in applies" :key="item.value" :label="item.label" :value="item.value" />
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
    import "~/assets/css/dialog/addmenu.scss";

    const props = withDefaults(
        defineProps<{
            menuVisible: boolean
        }>(),
        { menuVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:menuVisible', val: boolean): void
        (e: 'tree-change', val: any, name: string): void
    }>();

    const menuWbs = useWbsContext().value;
    console.log('menuWbs:', menuWbs);

    const loading = ref<boolean>(false);

    const formValue = ref({
        name: '长沙涌水闸项目',
        part: '',
        project: '长沙涌水闸工程',
        apply: '水闸EBS'
    });

    const form = ref();

    const parts = [
        {
            label: '策划',
            value: '策划'
        },
        {
            label: '评估',
            value: '评估'
        },
        {
            label: '决策',
            value: '决策'
        },
        {
            label: '设计',
            value: '设计'
        },
        {
            label: '施工',
            value: '施工'
        },
        {
            label: '竣工收工',
            value: '竣工收工'
        },
        {
            label: '投入生产',
            value: '投入生产'
        }
    ]

    const applies = [
        {
            label: '水闸EBS',
            value: '水闸EBS'
        }
    ]

    const rules = ref<FormRules<typeof formValue>>({
        part: [
            { 
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请选择项目阶段'));
                        return;
                    }
                    callback();
                },
                trigger: 'blur'
            }
        ],
        project: [
            {
                validator: (rule: any, value: any, callback: any) => {
                    if(value === ''){
                        callback(new Error('请输入单位工程名称'));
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
                console.log('submit!');
                ElMessage({
                    type: 'success',
                    message: '创建成功！'
                });
                closeDialog();
                emit('tree-change', menuWbs.menu, formValue.value.project);
            } else {
                console.log('error submit!')
            return false
            }
        })
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:menuVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.menuVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>