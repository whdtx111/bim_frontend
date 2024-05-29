<template>
    <div class="page-exchange flex flex-col flex-nowrap justify-between">
        <div class="page-exchange-tree flex-1">
            <div>
                <h3 class="inline-block">数据交换模板表</h3>
                <span class="cursor-pointer inline-block float-right hover:text-primary" @click="handleTemplateDialog">
                    <i class="iconfont icon-tianjia"></i>
                    新建
                </span>
            </div>
            <el-scrollbar style="max-height: calc(100% - 34px);width: 100%;">
                <MineTree 
                    :data="treeData"
                    node-key="id"
                    :default-expanded-keys="[2, 3]"
                    :icons="['icon-24gl-folderOpen', 'icon-24gl-folder', 'icon-biaoqian101', 'icon-biaoqian101']"
                    @node-contextmenu="handleContextMenu"
                    ref="tree"
                    @selectNode="handleNodeSelect"
                    >
                </MineTree>
            </el-scrollbar>
        </div>
        <div class="page-exchange-attribute mt-1">
            <el-scrollbar>
                <h3 style="padding-bottom: 10px;">
                    <i class="iconfont icon-subject-template"></i>
                    <span class="page-exchange-template-attr">模板属性</span>
                </h3>
                <div class="page-exchange-attribute-item">
                    <div class="page-exchange-attribute-title">
                        表格位置
                    </div>
                    <div class="page-exchange-attribute-content">
                        <span>{{ templateInfo.position }}</span>
                        <el-input v-model="templateInfo.content" style="width: 120px" />
                    </div>
                </div>
                <div class="page-exchange-attribute-item">
                    <div class="page-exchange-attribute-title">
                        表格信息
                    </div>
                    <div class="page-exchange-attribute-content border-bottom-solid">
                        <span>查看模板</span>
                        <el-select v-model="templateInfo.template" style="width: 120px" placeholder=" ">
                            <el-option
                                v-for="item in options"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                    <div class="page-exchange-attribute-content border-bottom-solid">
                        <span>查看名称</span>
                        <span>{{ templateInfo.name }}</span>
                    </div>
                    <div class="page-exchange-attribute-content">
                        <span>编辑人</span>
                        <span>{{ templateInfo.editor }}</span>
                    </div>
                </div>
                <div class="page-exchange-attribute-item">
                    <div class="page-exchange-attribute-title">
                        其他编辑
                    </div>
                    <div class="page-exchange-attribute-content border-bottom-solid">
                        <span>属性字段对应</span>
                        <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handlePropDialogShow">编&nbsp;&nbsp;辑</el-button>
                    </div>
                    <div class="page-exchange-attribute-content border-bottom-solid">
                        <span>模板元数据定义</span>
                        <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handleMetaDialogShow">编&nbsp;&nbsp;辑</el-button>
                    </div>
                    <div class="page-exchange-attribute-content">
                        <span>工程分解结构关联</span>
                        <el-button type="primary" style="width: 120px;" class="page-exchange-btn" @click="handleProjectDialogShow">编&nbsp;&nbsp;辑</el-button>
                    </div>
                </div>
            </el-scrollbar>
        </div>
    </div>
    <DialogMetaDialog
      v-if="showMetaDialog"
      ref="metaDialog"
      v-model:metaVisible="showMetaDialog"
    />
    <DialogPropDialog
      v-if="showPropDialog"
      ref="propDialog"
      v-model:propVisible="showPropDialog"
    />
    <DialogProjectDialog
      v-if="showProjectDialog"
      ref="projectDialog"
      v-model:projectVisible="showProjectDialog"
    />
    <DialogParamDialog
      v-if="showParamDialog"
      ref="paramDialog"
      v-model:paramVisible="showParamDialog"
      :id="paramDialogId"
    />
    <DialogTemplateDialog
      v-if="showTemplateDialog"
      ref="templateDialog"
      v-model:templateVisible="showTemplateDialog"
      @add-item="handleAddItem"
      :templates="templates"
    />
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service'
    import { data } from './config'
    import { isArray } from 'lodash-es'

    const fetchService = new FetchService()

    const { $eventBus } = useNuxtApp();

    const templateInfo = ref({
        position: '-',
        content: '',
        template: '',
        name: '-',
        editor: '-'
    })

    const showMetaDialog = ref<boolean>(false);
    const showPropDialog = ref<boolean>(false);
    const showProjectDialog = ref<boolean>(false);
    const showTemplateDialog = ref<boolean>(false);
    const treeData = ref<any>([]);
    const templates = ref<any>([]);
    // const showParamDialog = ref<boolean>(true);
    const showParamDialog = useState('showParamDialog', () => false);
    const paramDialogId = useState('paramDialogId', () => '');

    const metaDialog = ref();
    const propDialog = ref();
    const projectDialog = ref();
    const paramDialog = ref();
    const templateDialog = ref();
    const tree = ref();

    let folders: any = [];

    const options = ref<{ label: string, value: string }[]>([]);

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

    const handleTemplateDialog = () => {
        showTemplateDialog.value = true;
    }

    const extractTreeNode = (folder: any = [], data: any = {}) => {
        if(isArray(folder)){
            folder.map((item: any) => {
                if(item.id === data?.pid){
                    item.children.push(data);
                }else{
                    extractTreeNode(item.children, data);
                }
            })
        }
        
    }

    const handleContextMenu = (...args: any) => {
        console.log('args:', args);
        const [ev, object, node] = args;

        tree.value && tree.value.showContextMenu({
            showMenu: true,
            ev,
            object
        });
    }

    const handleNodeSelect = (node: any) => {
        console.log('node:', node);
    }

    const handleAddItem = (item: any) => {

    }

    watch(showMetaDialog, (newVal) => {
        console.log('showMetaDialog:', newVal);
    })

    watch(() => showTemplateDialog.value, (newVal) => {
        if(newVal === true){
            tree.value.getAllParentNodes();
        }
    })

    onMounted(() => {
        treeData.value = data;
        ($eventBus as any).on('changeInfo', (info = {}) => {
            templateInfo.value = info as any;
        });
        fetchService.get('/sp/template/getTemplateList.do', {
                branchId: 'a92956eb43'
        }).then((res: any) => {
            if(res.code === 200){
                folders = res.data.filter((item: any) => item.type === 'folder').map((item: any) => { return { ...item, label: item.name, children: [] } });
                res.data.map((item: any) => {
                    extractTreeNode(folders, { ...item, label: item.name, children: [] });
                })
                // treeData.value = folders;
            }
        })
    })


</script>
<style scoped>
    .page-exchange{
        /* width: 385px; */
        width: 20%;
        flex-shrink: 0;
        height: 100%;
        h3{
            font-family: 'PingFang Semibold';
            font-weight: 600;
            font-size: 16px;
            color: #000;
        }
        &-tree{
            margin: 5px;
            padding: 10px 15px;
            background-color: #fff;
        }
        &-attribute{
            min-height: 300px;
            margin: 5px 5px 0;
            padding: 10px 15px;
            background-color: #fff;
            h3{
                .page-exchange-template-attr{
                    line-height: 1em;
                    margin-left: 0.8em;
                    font-family: 'PingFang Semibold';
                    font-size: 16px;
                    color: #000;
                }
            }
            &-item{
                span{
                    font-family: 'PingFang Regular';
                    color: #000;
                }
                .page-exchange-attribute-title{
                    background-color: #195AFF;
                    color: #fff;
                    padding: 2px 10px;
                    border-radius: 3px;
                }
                .page-exchange-attribute-content{
                    padding: 10px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 14px;
                }
            }
        }
        &-btn{
            /* letter-spacing: 1em; */
            font-family: 'PingFang Regular';
            text-align: center;
        }
    }

    .border-bottom-solid{
        border-bottom: 1px solid #e9e9e9;
    }
</style>