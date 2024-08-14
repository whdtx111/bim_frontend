<template>
  <div class="w-full h-full part">
    <div class="part-top">
      <div class="w-full flex flex-row justify-between items-center p-3">
        <span class="card-title">{{ wbsContext.wbsTreeCurrent.type }}</span>
        <span class="icon-text" @click="handlePart">
            <i class="iconfont icon-plus-circle align-middle icon"></i>
            <span class="text">新增</span>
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
    <div class="h-[420px] part-bottom">
      <div class="w-full p-3 flex flex-row justify-between items-center">
        <span class="card-title">{{ wbsContext.wbsTreeCurrent.type }}</span>
        <div>
            <span class="icon-text mr-3" @click="handleProp">
                <i class="iconfont icon-plus-circle align-middle icon"></i>
                <span class="text">新增</span>
            </span>
            <span class="icon-text" :class="{'icon-disable' : !table.currentRow}" @click="handleDelete">
              <i class="iconfont icon-shanchu align-middle icon"></i>
              <span class="text">删除</span>
            </span>
        </div>
      </div>
      <div style="height: calc(100% - 54px);" class="table w-full">
        <el-table
          :data="table.data"
          empty-text="暂无新增属性"
          highlight-current-row
          show-overflow-tooltip
          @current-change="handleCurrentChange"
        >
          <el-table-column label="序号" width="55" type="index"/>
          <el-table-column label="属性名" prop="name" width="80"/>
          <el-table-column label="属性值" prop="value" width="68"/>
          <el-table-column label="单位" prop="units" width="55"/>
          <el-table-column label="操作" width="60">
            <template #default="scope">
              <i
                class="iconfont icon-bianji1 cursor-pointer hover:text-primary"
                @click="handleEdit(scope)"/>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {FetchService} from '~~/lib/server/fetch/service';
import {useAppStore} from '~~/lib/core/helpers/pinia';
import {isEmpty} from 'lodash-es'

const emits = defineEmits<{
  (e: 'part-show'): void
  (e: 'prop-show'): void
}>();

const {$eventBus} = useNuxtApp();
const store = useAppStore();
const route = useRoute();

const modelTable : any = useModelTableData().value;
const wbsContext = useWbsContext().value;

const fetchService = new FetchService();

const treeData = ref<any>([]);
const table = ref<any>({
  data: [
    {name: '1111', value: '222', units: '/'}
  ],
  loading: false,
  currentRow: null
});

const isEdit = ref<boolean>(false);
const editIndex = ref<number>(-1);

const handlePart = () => {
  emits('part-show');
}

const handleProp = () => {
  /*if (!wbsContext.partIsLeaf) {
    ElMessage({
      type: 'warning',
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      message: `请选择${wbsContext.wbsTreeCurrent.type}`
    });
    return;
  }*/
  emits('prop-show');
}

const handlePartClick = async (...data: any) => {
  debugger;
  const [object, node] = data[0];
  console.log('part node:', object, node);
  wbsContext.wbsCode = object.wbsCode;
  wbsContext.wbsName = object.wbsName || 'file';
  wbsContext.wbsIndex = data[1];
  wbsContext.partIsLeaf = node.isLeaf;
  wbsContext.nodeId = object.id;
  wbsContext.wbsTreeCurrent = object
  if (node.isLeaf) {
    try{
      modelTable.loading = true
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const {attributes,columns} = await handleGetTableColumnByLink(object.wbsCode)
      if (attributes) {
        const link: any = await fetchService.get('/sp/library/getElementWbs.do', {
          branchId: modelId.value,
          tempId: store.templateId,
          wbsCode: object.wbsCode
        })
        const elementIds = link?.data?.elementId || [];
        const {header,tableData,editable} = await handleGetTableDataByElements(elementIds,attributes) as any
        modelTable.filterHeader = columns
        modelTable.tableList = tableData;
        modelTable.header = header;
        modelTable.tableCellEditable = editable;
      } else {
        modelTable.tableList = [];
      }
    }finally {
      modelTable.loading = false
    }
  }
}

const handleCurrentChange = (currentRow) => {
  table.value = {
    ...unref(table),
    currentRow
  }
}

const handleEdit = (scope: any) => {
  emits('prop-show', scope.row);
}

const treeWalk = (arr: any) => {
  if (!(arr && arr.length > 0)) {
    return null;
  }
  const res = arr.map((item: any) => {
    const data = {...item};
    if (data.elements) {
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


const handleDelete = (scope: any) => {
  ElMessageBox.confirm(
    '确定要删除该条记录吗?',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      draggable: true,
      buttonSize : 'default',
      customClass : 'message-box'
    }
  ).then(() => {

  })
}

const getAllWbsCode = (arr: any, res = []) => {
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if ((!item.children || !item.children.length) && (!item.elements || !item.elements.length)) {
        res.push(item);
      }
      if (item.elements && item.elements.length) {
        getAllWbsCode(item.elements, res);
      }
      if (item.children && item.children.length) {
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
      .get('/sp/library/getLibrarysByWbs.do', {wbsCode: code, tempId})
      .then((res: any) => {
        if (res.code === 200) {
          resolve(res.data);
        } else {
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
      .post('/bff/psql/elementsv2', data)
      .then((res: any) => {
        // resolve(res);
        if (res.code === 200) {
          resolve(res.data);
        } else {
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

const getLinks = async (wbsCode : string) => {
  const params = {
    tempId: store.templateId,
    wbsCode
  }
  const {data : {librarys = [],parameters = []}} = await fetchService.get('/sp/library/getlink.do', params) as any
  return {
    librarys,
    parameters
  }
}

const getHeadSetByAttrs = ({librarys = [],parameters = []} : any) => {
  //更加name + category 去重
  const headerSet = [...librarys, ...parameters].reduce((acc,cur) =>{
    const contain = acc.some((item:any)=>item.name === cur.name && item.category === cur.category)
    if(!contain){
      acc.push(cur)
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  } ,[]);
  const attributes = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    librarys : librarys.map((item:any) => item.id),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    parameters : parameters.map((item:any) => item.id)
  }
  const columns = [...modelTable.disabledEditColumns, ...headerSet.map((item: any) => {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    return {prop: `${item.category}_${item.name}`, label: item.name, minWidth: '120'};
  })]
  return {
    columns,
    attributes
  }
}
const handleGetTableColumnByLink = async (wbsCode : string) => {
  const {librarys,parameters} = await getLinks(wbsCode)
  const {columns,attributes} = getHeadSetByAttrs({librarys,parameters})
  return {
    columns,
    attributes
  }
}

const handleGetTableColumnByCode = async (partData :any) => {

  const allWbsLeaf = getAllWbsCode(partData);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const allWbsCode = allWbsLeaf.map((item: any) => item.wbsCode || '');
  const columnsRaw = await Promise.all(allWbsCode.map((code: string) => getLinks(code)));

 const {librarys,parameters} =  columnsRaw.reduce((acc : any,cur : any)=>{
    if(isEmpty(acc)){
      acc = cur
    }else{
      acc?.librarys.push(...cur.librarys)
      acc?.parameters.push(...cur.parameters)
    }
    return acc
  },{})
  const {columns,attributes} = getHeadSetByAttrs({librarys,parameters})

  return {
    columns,
    attributes
  }
}

const handleGetTableDataByElements = async (elementIds :any,attributes : any) => {
  const data = {
    elementIds,
    streamId: projectId.value,
    branchId: modelId.value,
    attributes
  }
  return await getAllElementProp(data);
}
const handleGetTableDataByHeaderProp = async (attributes : any) => {
  const allLink: any = await fetchService.get('/sp/library/getAllElementWbs.do', {
    branchId: modelId.value,
    tempId: store.templateId
  })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const elementIds = allLink.data.map((item: any) => item.elementId)
  if (!isEmpty(attributes)) {
    const elementProp = await Promise.all(elementIds.map((elementIds: any) => {
      return handleGetTableDataByElements(elementIds,attributes)
    }))
    const tableData: any = elementProp.reduce((acc,cur) => {
      if(!acc.header){
        acc.header = cur.header
      }
      if(!acc.editable){
        acc.editable = cur.editable
      }
      if(!acc.tableData){
        acc.tableData = cur.tableData
      }else{
        acc.tableData.push(...cur.tableData)
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc;
    },{})

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
   return tableData

  } else {
    return []
  }
}

onMounted(() => {
  ($eventBus as any).on('partTree-change', async (partData: any) => {
    // TODO: 目前wbs是预置的，没有id暂时使用静态id代替
    wbsContext.wbsId = 1;
    const extractData = treeWalk(partData);
    treeData.value = extractData;
    wbsContext.wbsTree = extractData;

    try{
      modelTable.loading = true
      const {attributes,columns} = await handleGetTableColumnByCode(partData)
      const {tableData,header,editable} = await handleGetTableDataByHeaderProp(attributes)
      modelTable.filterHeader = columns;
      modelTable.tableList = tableData;
      modelTable.header = header;
      modelTable.tableCellEditable = editable;
    }finally {
      modelTable.loading = false
    }

    $eventBus.emit('init-formValue');

  });
  ($eventBus as any).on('part-add', (data: any) => {
    const {index, part} = data;
    treeData.value[index].children.push(part);
  });

})
</script>
<style scoped lang="scss">
.card-title {
  font-family: PingFang SC;
  font-size: 16px;
  font-weight: 500;
  color: rgba(16, 24, 40, 1)
}

.icon-text {
  cursor: pointer;
  color: rgba(0, 0, 0, 1);
  font-weight: 400;

  &.icon-disable {
    pointer-events: none;
    color: var(--el-text-color-disabled)
  }

  &:hover {
    color: var(--el-color-primary)
  }

  .icon {
    font-size: 18px;
    padding-right: 2px;
  }

  .text {
    font-size: 14px;
  }
}

.part {
  border-left: 1px solid rgba(234, 236, 240, 1);

  &-top {
    height: calc(100% - 420px);
  }

  &-bottom {
    border-top: 1px solid rgba(234, 236, 240, 1);
  }
}

:deep() {
  .is-current > .el-tree-node__content {
    background-color: #ecf5ff;

    span {
      color: #157dec;
    }
  }
}
</style>
