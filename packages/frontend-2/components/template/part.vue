<template>
    <div class="w-full h-full" style="border-left: 1px solid #eaecf0;">
        <div style="height: calc(100% - 420px);">
            <div class="w-full flex flex-row justify-between items-center p-3">
                <span class="font-semibold" style="font-size: 16px;" >{{ treeData.length > 1 ? '分部列表' : '部位列表' }}</span>
                <span class="cursor-pointer hover:text-primary" @click="handlePart">
                    <i class="iconfont icon-plus-circle align-middle" style="font-size: 20px;"></i>
                    <span style="font-size: 14px;"> 新增部位</span>
                </span>
            </div>
            <el-scrollbar style="height: calc(100% - 54px);" class="p-2">
                <el-tree
                    v-for="(item, index) in treeData"
                    :key="item.id"
                    :data="[item]"
                    default-expand-all
                    @node-click="(...node: any) => handlePartClick(node, index)"
                    >
                    <template #default="scope">
                        <div
                            :class="['text-black', 'w-[160px]', 'truncate']"
                            :title="scope.data.wbsName"
                        >
                            <span>{{ scope.data.wbsName }}</span>
                        </div>
                    </template>
                </el-tree>
            </el-scrollbar>
        </div>
        <div class="h-[420px]" style="border-top: 1px solid #eaecf0;">
            <div class="w-full p-3 flex flex-row justify-between items-center">
                <span class="font-semibold" style="font-size: 16px;" >{{ treeData.length > 1 ? '分部属性' : '部位属性' }}</span>
                <div>
                    <span class="cursor-pointer hover:text-primary mr-3" @click="handleProp">
                        <i class="iconfont icon-plus-circle align-middle" style="font-size: 20px;"></i>
                        <span style="font-size: 14px;"> 新增</span>
                    </span>
                    <span class="cursor-pointer hover:text-primary" @click="isDelete = !isDelete">
                        <template v-if="!isDelete">
                            <i class="iconfont icon-shanchu align-middle" style="font-size: 20px;"></i>
                            <span style="font-size: 14px;"> 删除</span>
                        </template>
                        <template v-else>
                            <i class="iconfont icon-bianji1 align-middle" style="font-size: 20px;"></i>
                            <span style="font-size: 14px;"> 编辑</span>
                        </template>
                    </span>
                </div>
            </div>
            <el-scrollbar style="height: calc(100% - 54px);">
                <el-table
                 :data="tableData"
                 class="w-full h-full px-5"
                 :cell-style="{ 'text-align': 'center' }"
                 :header-cell-style="{ 'text-align': 'center', 'background': 'rgb(242, 247, 249)' }"
                 :header-row-style="{ 'color': 'rgb(71, 84, 103)' }"
                 empty-text="暂无新增属性"
                 >
                  <el-table-column label="序号" width="50">
                    <template #default="scope">
                        {{ scope.$index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="属性名" prop="name" width="58">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.name">{{ scope.row.name }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="属性值" prop="value" width="55">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.value">{{ scope.row.value }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="单位" prop="units" width="55">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.units">{{ scope.row.units }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="60">
                    <template #default="scope">
                        <template v-if="!isDelete">
                            <i
                                class="iconfont icon-bianji1 cursor-pointer hover:text-primary"
                                @click="handleEdit(scope)" />
                        </template>
                        <template v-else>
                            <i
                                class="iconfont icon-shanchu cursor-pointer hover:text-primary"
                                @click="handleDelete(scope)" />
                        </template>
                    </template>
                  </el-table-column>
                </el-table>
            </el-scrollbar>
        </div>
    </div>
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    import { useAppStore } from '~~/lib/core/helpers/pinia';

    const emits = defineEmits<{
        (e: 'part-show'): void
        (e: 'prop-show'): void
        (e: 'putProp-show', id: string): void
    }>();

    const { $eventBus } = useNuxtApp();
    const store = useAppStore();
    const route = useRoute();

    const modelTable = useModelTableData().value;
    const wbsContext = useWbsContext().value;

    const fetchService = new FetchService();

    const treeData = ref<any>([]);
    const tableData = ref<any>();
    const isDelete = ref<boolean>(false);
    const isEdit = ref<boolean>(false);
    const editIndex = ref<number>(-1);

    const data = [
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
        { name: '桩长', value: '320', units: 'm' },
        { name: '半径', value: '50', units: 'm' },
        { name: '质量', value: '500', units: 'kg' },
    ]

    const handlePart = () => {
        emits('part-show');
    }

    const handleProp = () => {
        if(!wbsContext.partIsLeaf){
            ElMessage({
                type: 'warning',
                message: '请选择部位'
            });
            return;
        }
        emits('prop-show');
    }

    const handlePartClick = async (...data: any) => {
      debugger;
        const [ object, node ] = data[0];
        console.log('part node:', object, node);
        wbsContext.wbsCode = object.wbsCode;
        wbsContext.wbsName = object.wbsName || 'file';
        wbsContext.wbsIndex = data[1];
        wbsContext.partIsLeaf = node.isLeaf;
        wbsContext.nodeId = object.id;
        if(node.isLeaf){
            tableData.value = object.props || [];
            //const columns: any = await getLibrary(object.wbsCode);
            const params : any = {
              wbsCode : object.wbsCode,
              tempId : store.templateId
            }
            const {data : {librarys,parameters}} = await fetchService.get('/sp/library/getlink.do', params) as any
            debugger;
            const colName = [...librarys,...parameters].map((item: any) => item.name);
            modelTable.filterHeader = [...colName].map((item: any) => {
                return { prop: item, label: item, value: item, name: item, type: 'input', editable: false };
            })

            if(modelTable.filterHeader.length){
                modelTable.filterHeader = [ { prop: 'elementId', label: 'elementId', value: 'elementId', name: 'elementId', type: 'input', editable: false }, { prop: 'category', label: '类别', value: 'category', name: 'category', type: 'input', editable: false }, { prop: 'type', label: '类型', value: 'type', name: 'type', type: 'input', editable: false }, ...modelTable.filterHeader ]
                const link: any = await fetchService.get('/sp/library/getElementWbs.do', { branchId: modelId.value, tempId: store.templateId, wbsCode: object.wbsCode })
                const elementId = link?.data?.elementId || [];
                const data = { elementIds: elementId, streamId: projectId.value, attributes: [ ...colName ] };
                const tableList = await getAllElementProp(data);
                modelTable.tableList = tableList;
            }else{
                modelTable.tableList = [];
            }

        }
    }

    const handleEdit = (scope: any) => {
        console.log('scope:', scope);
        editIndex.value = scope.$index;
        isEdit.value = true;
        emits('putProp-show', scope.$index);
    }

    const treeWalk = (arr: any) => {
        if(!(arr && arr.length > 0)){
            return null;
        }
        const res = arr.map((item: any) => {
            const data = { ...item };
            if(data.elements){
                data.children = data.elements;
                data.children = treeWalk(data.children);
                data.elements = null;
                return data;
            }
            data.children = treeWalk(data.children);
            return data;
        })

        return res;
    }

    const handleUpdate = () => {
        isEdit.value = false;
        editIndex.value = -1;
    }

    const handleDelete = (scope: any) => {
        tableData.value.splice(scope.$index, 1);
    }

    const getAllWbsCode = (arr: any, res = []) => {
        if(Array.isArray(arr)){
            for(const item of arr){
                if((!item.children || !item.children.length) && (!item.elements || !item.elements.length)){
                    res.push(item);
                }
                if(item.elements && item.elements.length){
                    getAllWbsCode(item.elements, res);
                }
                if(item.children && item.children.length){
                    getAllWbsCode(item.children, res);
                }

            }
        }
        return res;
    }

    const getLibrary = (code: string = '') => {
        const tempId = store.templateId;
        return new Promise((resolve, reject) => {
            fetchService
                .get('/sp/library/getLibrarysByWbs.do', { wbsCode: code, tempId })
                .then((res: any) => {
                    if(res.code === 200){
                        resolve(res.data);
                    }else{
                        resolve(res.msg);
                    }
                })
        }).catch((err) => {
            console.error('err:', err);
        })
    }

    const getAllElementProp = (data: any) => {
        return new Promise((resolve, reject) => {
            fetchService
                .post('/bff/psql/elements', data)
                .then((res: any) => {
                    // resolve(res);
                    if(res.code === 200){
                        resolve(res.data);
                    }else{
                        ElMessage({
                            type: 'warning',
                            message: res.msg
                        });
                        reject(res.msg);
                    }
                })
        })
    }

    const projectId = computed(() => (route.params.id || '') as string);
    const modelId = computed(() => (route.params.modelId || '') as string);

    onMounted(() => {
        tableData.value = [];
        ($eventBus as any).on('partTree-change', async (partData: any) => {
            const extractData = treeWalk(partData);

            treeData.value = extractData;
            wbsContext.wbsTree = extractData;
            const allWbsLeaf = getAllWbsCode(partData);

            const allWbsCode = allWbsLeaf.map((item: any) => item.wbsCode || '');
            const columns = await Promise.all(allWbsCode.map((code: string) => getLibrary(code)));
            const allLink: any = await fetchService.get('/sp/library/getAllElementWbs.do', { branchId: modelId.value, tempId: store.templateId })
            const elementIds = allLink.data.map((item: any) => {
                return item.elementId;
            });

            const headerSet = new Set();
            columns.forEach((arr: any) => {
                if(arr.length){
                    for(const item of arr){
                        headerSet.add(item.name);
                    }
                }
            })

            modelTable.filterHeader = [...headerSet].map((item: any) => {
                const data = { prop: item, label: item, value: item, name: item, type: 'input', editable: false };
                return data;
            });

            // TODO: 目前wbs是预置的，没有id暂时使用静态id代替
            wbsContext.wbsId = 1;
            if(modelTable.filterHeader.length){
                modelTable.filterHeader = [ { prop: 'elementId', label: 'elementId', value: 'elementId', name: 'elementId', type: 'input', editable: false }, { prop: 'category', label: '类别', value: 'category', name: 'category', type: 'input', editable: false }, { prop: 'type', label: '类型', value: 'type', name: 'type', type: 'input', editable: false }, ...modelTable.filterHeader ]
                const elementProp = await Promise.all(elementIds.map((item: any) => {
                    const data = { elementIds: item, streamId: projectId.value, attributes: [...headerSet] };
                    return getAllElementProp(data);
                }))

                const tableData:any = [];
                elementProp.map((item) => {
                    tableData.push(...item);
                })
                modelTable.tableList = tableData;
                ($eventBus as any).emit('init-formValue');
            }else{
                modelTable.tableList = [];
            }
        });
        ($eventBus as any).on('part-add', (data: any) => {
            const { index, part } = data;
            treeData.value[index].children.push(part);
        });
        ($eventBus as any).on('table-add', (prop: any) => {
            const { data, index } = prop;
            const nodeId = wbsContext.nodeId;
            const children = treeData.value[index].children;
            children.map((item: any, idx: number) => {
                if(item.id === nodeId){
                    if(item.props){
                        treeData.value[index].children[idx].props.push(data);
                    }else{
                        treeData.value[index].children[idx].props = [data];
                    }
                }
            })
            tableData.value.push(data);
        });
    })
</script>
<style scoped>
    :deep(){
        .is-current > .el-tree-node__content{
            background-color: #ecf5ff;
            span{
                color: #157dec;
            }
        }
    }
</style>
