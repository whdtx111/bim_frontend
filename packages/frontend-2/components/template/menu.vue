<template>
    <div class="page-template w-full h-full flex-1">
        <el-scrollbar class="w-full min-h-[300px] max-h-[48%] pb-5">
            <MineTree 
                :data="treeData"
                node-key="id"
                :default-expanded-keys="[2, 3]"
                :icons="['#icon-a-wenjianjia1', '#icon-folder-open-color', '#icon-biaoqian101', '#icon-biaoqian101']"
                @node-contextmenu="handleContextMenu"
                ref="tree"
                @selectNode="handleNodeSelect"
                class="px-3"
                >
            </MineTree>
        </el-scrollbar>
        <div class="page-template-attr w-full max-h-[52%] min-h-[300px] py-3 px-5">
            <div class="text-slate-500" style="font-size: 14px;">
                <el-scrollbar>
                    <h3>
                        <i class="iconfont icon-subject-template"></i>
                        <span class="text-black" style="font-size: 16px;">模板属性</span>
                    </h3>
                    <div class="py-1 px-2 rounded bg-slate-100 text-slate-500 my-3">
                        模板信息
                    </div>
                    <div class="flex flex-row flex-nowrap justify-between my-2">
                        <span>模板名称</span>
                        <el-input v-model="templateInfo.content" style="width: 120px" />
                    </div>
                    <el-divider />
                    <div class="flex flex-row flex-nowrap justify-between my-2">
                        <span>模板位置</span>
                        <el-select v-model="templateInfo.template" style="width: 120px" placeholder=" ">
                            <el-option
                                v-for="item in options"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                    <el-divider />
                    <div class="flex flex-row flex-nowrap justify-between my-2">
                        <span>描述</span>
                        <el-input v-model="templateInfo.content" style="width: 120px" />
                    </div>
                    <el-divider />
                    <div class="flex flex-row flex-nowrap justify-between my-2">
                        <span>创建人</span>
                        <span>-</span>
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
                </el-scrollbar>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    import { data } from './config.ts';

    const fetchService = new FetchService();

    const treeData = ref();

    const templateInfo = ref({
        position: '-',
        content: '',
        template: '',
        name: '-',
        editor: '-'
    })

    treeData.value = data;
    
</script>
<style scoped lang="scss">
    .page-template{
        :deep(){
            .el-divider--horizontal{
                margin: 0;
            }
            .el-scrollbar{
                // height: initial;
            }
        }
        &-attr{
            border-top: 1px solid #eaecf0;
        }
    }
</style>