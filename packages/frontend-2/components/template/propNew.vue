<template>
    <div class="page-template-attr w-full py-3 px-5 bg-white">
        <div class="text-slate-500" style="font-size: 14px;">
            <h3>
                <i class="iconfont icon-subject-template"></i>
                <span class="text-black" style="font-size: 16px;">模板属性</span>
            </h3>
            <div class="py-1 px-2 rounded bg-slate-100 text-slate-500 my-3">
                模板信息
            </div>
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>模板名称</span>
                <span>{{ templateInfo.name }}</span>
            </div>
            <el-divider />
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>模板位置</span>
                <span>{{ templateInfo.position }}</span>
            </div>
            <el-divider />
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>描述</span>
                <span>{{ templateInfo.content }}</span>
            </div>
            <el-divider />
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>创建人</span>
                <span>{{ templateInfo.creator }}</span>
            </div>
            <div class="py-1 px-2 rounded bg-slate-100 text-slate-500 my-3">
                其他编辑
            </div>
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>属性字段对应</span>
                <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handlePropDialogShow">编&nbsp;&nbsp;辑</el-button>
            </div>
            <el-divider />
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>模板元数据定义</span>
                <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handleMetaDialogShow">编&nbsp;&nbsp;辑</el-button>
            </div>
            <el-divider />
            <div class="flex flex-row flex-nowrap justify-between my-2">
                <span>工程分解结构关联</span>
                <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handleProjectDialogShow">编&nbsp;&nbsp;辑</el-button>
            </div>
        </div>
    </div>
    <DialogMetaDialog
      ref="metaDialog"
      v-model:metaVisible="showMetaDialog"
    />
    <DialogPropDialog
      ref="propDialog"
      v-model:propVisible="showPropDialog"
    />
    <DialogProjectDialog
      ref="projectDialog"
      v-model:projectVisible="showProjectDialog"
    />
    <DialogParamDialog
      ref="paramDialog"
      v-model:paramVisible="showParamDialog"
    />
    <DialogParamPutDialog
      ref="paramPutDialog"
      v-model:paramPutVisible="showParamPutDialog"
    />
</template>
<script setup lang="ts">
import { template } from 'lodash-es';

    const { $eventBus } = useNuxtApp();

    const showMetaDialog = ref<boolean>(false);
    const showPropDialog = ref<boolean>(false);
    const showProjectDialog = ref<boolean>(false);

    const showParamDialog = useState('showParamDialog', () => false);
    const showParamPutDialog = useState('showParamPutDialog', () => false);

    const metaDialog = ref();
    const propDialog = ref();
    const projectDialog = ref();
    const paramDialog = ref();
    const paramPutDialog = ref();

    const templateInfo = ref({
        position: '',
        content: '',
        name: '',
        creator: '-'
    });


    const handleMetaDialogShow = () => {
        showMetaDialog.value = true;
    }

    const handlePropDialogShow = () => {
        showPropDialog.value = true;
    }

    const handleProjectDialogShow = () => {
        showProjectDialog.value = true;
    }

    const handleMenuDialog = () => {

    }

    onMounted(() => {
        ($eventBus as any).on('changeInfo', (val: any) => {
            console.log('changeInfo val:', val);
            templateInfo.value = val;
        });
        ($eventBus as any).on('template-change', ({ label }: { label: string }) => {
            console.log('template change:', label);
            templateInfo.value.position = label;
        });
    })
</script>
<style lang="scss" scoped>
    .page-template-attr{
        border-top: 1px solid #eaecf0;
        height: 420px;
        :deep(){
            .el-divider--horizontal{
                margin: 0;
            }
            .el-scrollbar{
                // height: initial;
            }
        }
    }
</style>