<template>
    <div class="page-exchange">
        <div class="page-exchange-tree">
            <h3>数据交换模板表</h3>
            <el-tree
                style="max-width: 600px"
                :data="treeData"
                :props="defaultProps"
                ref="tree"
            >
                <template #default="scope">
                    <span class="page-exchange-tree-text">
                        <i class="iconfont icon-wenjianjia-dakai" v-if="scope.node.level === 1 && scope.node.expanded"></i>
                        <i class="iconfont icon-24gl-folder" style="font-weight: bold;" v-if="scope.node.level === 1 && !scope.node.expanded"></i>
                        <i class="iconfont icon-biaoqian101" v-if="scope.node.level === 2"></i>
                        {{ scope.node.label }}</span>
                </template>
            </el-tree>
        </div>
        <div class="page-exchange-attribute">
            <h3 style="padding-bottom: 10px;">
                <i class="iconfont icon-subject-template"></i>
                <span class="page-exchange-template-attr">模板属性</span>
            </h3>
            <div class="page-exchange-attribute-item">
                <div class="page-exchange-attribute-title">
                    表格位置
                </div>
                <div class="page-exchange-attribute-content">
                    <span>节段梁</span>
                    <el-input v-model="position" style="width: 120px" />
                </div>
            </div>
            <div class="page-exchange-attribute-item">
                <div class="page-exchange-attribute-title">
                    表格信息
                </div>
                <div class="page-exchange-attribute-content border-bottom-solid">
                    <span>查看模板</span>
                        <el-select v-model="tableInfo.template" style="width: 120px">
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
                    <span>{{ tableInfo.name }}</span>
                </div>
                <div class="page-exchange-attribute-content">
                    <span>编辑人</span>
                    <span>{{ tableInfo.editor }}</span>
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
      :id="modelId"
    />
</template>
<script setup lang="ts">
    import { data, Tree } from './config'

    const position = ref('BOQ')

    const tableInfo = ref({
        template: '混凝土',
        name: '上部结构_梁',
        editor: 'Liuweijia'
    })

    const modelId = ref<string>('');

    const showMetaDialog = ref<boolean>(false);
    const showPropDialog = ref<boolean>(false);
    const showProjectDialog = ref<boolean>(false);
    // const showParamDialog = ref<boolean>(true);
    const showParamDialog = useState('showParamDialog', () => false);
    const paramDiaglogId = useState('paramDialogId', () => '');
    
    const treeData = ref([]);

    const tree = ref();
    const metaDialog = ref();
    const propDialog = ref();
    const projectDialog = ref();
    const paramDialog = ref();

    const options: { label: string, value: string }[] = [
        { label: '混凝土', value: '混凝土' },
        { label: '钢筋', value: '钢筋' }
    ]

    const handleMetaDialogShow = () => {
        showMetaDialog.value = true;
    }

    const handlePropDialogShow = () => {
        showPropDialog.value = true;
    }

    const handleProjectDialogShow = () => {
        showProjectDialog.value = true;
    }

    const dfs = (tree: Tree[]) => {
        const res:any = [];
        if(Array.isArray(tree)){
            for(const item of tree){
                const data = { ...item };
                data.children = dfs(item.children || []);
                res.push(data);
            }
        }
        return res;
    }

    watch(showMetaDialog, (newVal) => {
        console.log('showMetaDialog:', newVal);
    })

    onMounted(() => {
        treeData.value = dfs(data);
    })


</script>
<style scoped>
    .page-exchange{
        width: 385px;
        flex-shrink: 0;
        height: 100%;
        /* flex-basis: 385px; */
        &-tree{
            height: 450px;
            background-color: #fff;
            margin: 5px;
            padding: 10px 15px;
            overflow-y: scroll;
            h3{
                font-family: 'PingFang Semibold';
                font-weight: 600;
                font-size: 16px;
                color: #000;
            }
            &-text{
                color: #000;
                font-family: 'PingFang Regular';
            }
        }
        &-attribute{
            min-height: 300px;
            margin: 5px 5px 0;
            padding: 10px 15px;
            background-color: #fff;
            h3{
                .page-exchange-template-attr{
                    letter-spacing: 1em;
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