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
                        <el-option v-for="(item, index) in levels" :key="item.id" :label="item.wbsName" :value="index" />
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
    import { FetchService } from '~~/lib/server/fetch/service';
    import { useActiveUser } from '~~/lib/auth/composables/activeUser'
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
    const fetchService = new FetchService();
    const { activeUser } = useActiveUser()
    const { $eventBus } = useNuxtApp();  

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
            const children = levels.value[formValue.level].children.sort((a, b) => a.wbsCode > b.wbsCode ? 1 : -1);
            const lastCode = children[children.length - 1].wbsCode || '';
            const wbsNumber = Number(lastCode.slice(lastCode.length - 2)) + 1;
            const wbsCode = `${lastCode.slice(0, lastCode.length - 2)}${wbsNumber < 10 ? '0' + wbsNumber : wbsNumber}`;
            const part = { wbsCode, wbsName: formValue.name, wbsLv: 4, type: '位置', detail: '', modifyUser: activeUser.value.name };

            if (valid) {
                fetchService
                    .post('/sp/library/addWbs.do', part)
                    .then((res: any) => {
                        if(res.code === 200){
                            ElMessage({
                                type: 'success',
                                message: '部位新增成功！'
                            });
                            ($eventBus as any).emit('part-add', { part, index: formValue.level });
                            closeDialog();
                        }
                    })
        
            } else {
                console.log('error submit!')
                return false
            }
        })
    }

    const openDialog = () => {
        const wbsTree = toRaw(wbsContext.wbsTree) || [];
        console.log('wbsTree:', wbsTree);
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