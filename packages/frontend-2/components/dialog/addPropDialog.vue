<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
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
                >
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性名称" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="输入名称"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="版本">
                            <el-input style="width: 100%;" size="default" v-model="formValue.version" placeholder="输入版本" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="属性描述" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="属性分类" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.version" placeholder="选择属性分类" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="单位" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="数据类型" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.version" placeholder="选择数据类型" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="BIM软件数据" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="参数类型" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.version" placeholder="选择参数类型" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="参数组" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="添加一段描述"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-divider />
                <el-row :gutter="24" style="margin-top: 18px;">
                    <el-col :span="12">
                        <el-form-item label="属性值" required>
                            <el-input style="width: 100%;" size="default" v-model="formValue.name" placeholder="输入属性值"/>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div>
                    <el-button size="default" plain @click="closeDialog">取消</el-button>
                    <el-button size="default" type="primary">创建</el-button>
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
            addPropVisible: boolean
        }>(),
        { addPropVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:addPropVisible', val: boolean): void
    }>();

    const loading = ref<boolean>(false);

    const formValue = reactive({
        name: '',
        version: '',
        level: ''
    });

    // 关闭回调
    const closeDialog = () => {
        emit('update:addPropVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.addPropVisible)

    onMounted(() => {

    })

    defineExpose({
        closeDialog
    })
</script>